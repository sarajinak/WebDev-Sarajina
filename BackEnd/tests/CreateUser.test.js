jest.mock("../model/userModel", () => ({
  createUser: jest.fn(),
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
}));
jest.mock("../middleWare/uploads", () => ({
  single: () => (req, res, next) => {
    req.file = null;
    next();
  },
}));

const request = require("supertest");
const app = require("../server");
const { createUser } = require("../model/userModel");
const bcrypt = require("bcrypt");

describe("POST /api/create", () => {
  
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("it returns 200 and creates user", async () => {
    const mockUser = {
      id: 1,
      name: "abc",
      email: "abc@gmail.com",
      password: "hashed",
      image: null,
    };
    
    bcrypt.hash.mockResolvedValue("hashed");
    createUser.mockResolvedValue(mockUser);

    const res = await request(app).post("/api/create").send({
      name: "abc",
      email: "abc@gmail.com",
      password: "password123", 
    });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Created Successfully");
  });

  test("should return 200 and 'unsuccessful' message if DB fails", async () => {
    bcrypt.hash.mockResolvedValue("hashed_password");
    createUser.mockRejectedValue(new Error("DB error"));

    const res = await request(app)
      .post("/api/create")
      .send({
        name: "John",
        email: "john@example.com",
        password: "123456",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("unsuccessful");
    expect(res.body.e).toBe("DB error");
  });

  test("should return 200 and 'unsuccessful' message if bcrypt fails", async () => {
    bcrypt.hash.mockRejectedValue(new Error("hash error"));

    const res = await request(app)
      .post("/api/create")
      .send({
        name: "John",
        email: "john@example.com",
        password: "123456",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("unsuccessful");
    expect(res.body.e).toBe("hash error");
  });
});