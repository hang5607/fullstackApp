import { checkNara } from "../services/naraSpellService.js";

export const check = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "text가 필요합니다." });
    }

    const errors = await checkNara(text);
    return res.status(200).json({ errors }); // { wrong, correct, help } 배열 반환
  } catch (error) {
    console.error("Spellcheck Error:", error);
    return res.status(500).json({ error: error.message });
  }
};
