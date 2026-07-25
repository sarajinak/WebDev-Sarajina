jest.mock("../model/userModel", () => ({
  existingUser: jest.fn(),
}));

jest.mock("bcrypt", () => ({
  compare: jest.fn(),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn().mockReturnValue("mocked-jwt-token"),
}));

const request = require("supertest");
const app = require("../server");
const { existingUser } = require("../model/userModel");
const bcrypt = require("bcrypt");

describe("POST /api/login", () => {

  afterEach(() => { jest.clearAllMocks(); });

  test("should return 200 and login successfully when credentials are correct", async () => {
    const mockUser = {
      id: 1,
      email: "john@example.com",
      password: "hashedPassword123",
      role: "user"
    };

    existingUser.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(true);

    const res = await request(app)
      .post("/api/login")
      .send({ email: "john@example.com", password: "password123" });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("login successful");
    expect(res.body).toHaveProperty("token");
    expect(res.body.user).not.toHaveProperty("password");
  });

  test("should return 200/unsuccessful message if email is not registered", async () => {
    existingUser.mockResolvedValue(null);

    const res = await request(app)
      .post("/api/login")
      .send({ email: "wrong@example.com", password: "password123" });

    expect(res.body.message).toBe("email is not registered");
  });

  test("should return 200/unsuccessful message if password does not match", async () => {
    const mockUser = {
      id: 1,
      email: "john@example.com",
      password: "hashedPassword123",
      role: "user"
    };

    existingUser.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(false);

    const res = await request(app)
      .post("/api/login")
      .send({ email: "john@example.com", password: "wrongpassword" });

    expect(res.body.message).toBe("password does not match");
  });

});