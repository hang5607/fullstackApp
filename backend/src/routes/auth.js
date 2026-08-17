import * as authController from "../controllers/authController.js";
import express from "express";
import { authenticate } from "../middleware/auth.js";
import { csrfProtect } from "../middleware/csrf.js";

// const authController = require("../controllers/authController");
// const express = require("express");
const router = express.Router();

router.post("/register", authController.register);
// router.post("/login", authController.login);

// OAuth 로그인
router.post("/oauth", authController.oauthLogin);

// Token — CSRF 보호
router.post("/refresh", csrfProtect, authController.refresh);

// 내 정보 (보호된 API)
router.get("/me", authenticate, authController.me);

// 로그아웃 — CSRF 보호
router.post("/logout", csrfProtect, authController.logout);

router.post("/logout-all", authenticate, authController.logoutAll); // 보호

export default router;
