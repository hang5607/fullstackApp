// PNU(부산대) 맞춤법 검사 API — 정식 API 키 인증 엔드포인트 (AWS API Gateway).
// nara-speller.co.kr 웹페이지용 내부 엔드포인트(/api/check)와는 다른 통로.

import axios from "axios";
import { XMLParser } from "fast-xml-parser";

const SPELLER_URL =
  "https://dcplxo2e85.execute-api.ap-northeast-2.amazonaws.com/v1/PnuWebSpeller/check";

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  // 반복될 수 있는 요소는 무조건 배열로 강제 (오류 1개일 때도 배열로 통일)
  isArray: (name) => ["PnuErrorWord", "CandWord"].includes(name),
});

// 진입점
export const checkNara = async (text) => {
  const API_KEY = process.env.PNU_SPELLER_API_KEY;
  const { data: xml } = await axios.post(
    SPELLER_URL,
    { sentence: text },
    {
      params: { weakOpt: 0 },
      headers: {
        "Content-Type": "application/json; utf-8",
        "x-api-key": API_KEY,
      },
    },
  );

  // <Help> 안의 <br/>가 XML 파서한테 자식 요소로 쪼개져서 텍스트가 잘리는 걸 방지
  // → 파싱 전에 미리 공백으로 치환

  const cleaned = xml.replace(/<br\s*\/?>/gi, " ");

  return parsePnu(cleaned);
};

//XML 문자열을 우리가 쓰기 편한 배열로 변환 [{wrong, correct, help}, ...]
const parsePnu = (xml) => {
  const parsed = xmlParser.parse(xml);
  const root = parsed?.PnuNlpSpeller;
  if (!root) return [];

  // <Error>는 진짜 오류일 때도, "오류 없음"을 알릴 때도 나타남 — 메시지로 구분
  if (root.Error) {
    const msg = root.Error["@_msg"] ?? "";
    if (msg.includes("발견되지 않았습니다")) return []; // 정상: 오류 없음
    throw new Error(msg || "PNU 맞춤법 검사 오류");
  }

  //"오류 목록 있으면 꺼내고, 없으면 그냥 빈 배열로 취급
  const words = root.PnuErrorWordList?.PnuErrorWord ?? [];

  return words
    .map((w) => ({
      wrong: (w.OrgStr ?? "").toString().trim(),
      correct: firstCandWord(w.CandWordList),
      help: normalizeSpace(extractText(w.Help)),
    })) //map 배열 하나하나를 우리가 원하는 {wrong, correct, help} 모양으로 바꿈
    .filter((e) => e.wrong && e.correct && e.wrong !== e.correct);
};

// CandWordList 안의 첫 번째 CandWord가 여러 개(교정 후보 여러 개) 있을 수 있는데, 그중 첫 번째만 정답
const firstCandWord = (candWordList) => {
  const cands = candWordList?.CandWord;
  if (!cands || cands.length === 0) return "";
  return cands[0].toString().trim();
};

// 속성이 붙은 노드는 { '@_...': ..., '#text': '...' } 형태로 오므로 순수 텍스트만 추출
const extractText = (node) => {
  if (node == null) return "";
  if (typeof node === "string") return node;
  return node["#text"] ?? "";
};

// XML 엔티티가 안 풀리고 남아있는 경우를 대비한 안전장치
const decodeEntities = (str) =>
  str
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&"); // 이 줄은 반드시 맨 마지막에 (먼저 하면 &amp;apos; 같은 걸 망가뜨림)

//연속된 공백/줄바꿈을 공백 하나로 합치고, 앞뒤 공백을 제거
const normalizeSpace = (str) => decodeEntities(str).replace(/\s+/g, " ").trim();
