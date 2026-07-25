import axios from "axios";
import {data} from "react-router-dom";

const Api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

Api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const createUser = (data) => {
  return Api.post("/api/create", data);
};

export const LoginUser = (data) => {
  return Api.post("/api/login", data);
};
export const forgotPassword = async (email) => {
  return await Api.post("/api/forgotpassword", { email }); 
};

export const resetPassword = async (token, data) => {
  return await Api.post(`/api/resetPassword/${token}`, data);
};

export const getAllUser = (search = "") => {
  return Api.get("/api/getAll",{
    params:{search},
  });
};

export const getUserById=(id)=>{
  return Api.get(`/api/getId/${id}`)
};

export const UpdateUser=(id,data)=>{
  return Api.put(`/api/updateById/${id}`,data);
};

export const DeleteUserById=(id)=>{
  return Api.delete(`/api/DeleteId/${id}`);
};