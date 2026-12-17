// src/api/auth.js
import axios from "axios";
import { apiUrl } from "./client";

export const register = (name, email, password) =>
  axios.post(apiUrl("/api/auth/register"), { name, email, password });

export const login = (email, password) =>
  axios.post(apiUrl("/api/auth/login"), { email, password });
