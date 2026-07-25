jest.mock("../model/userModel", () => ({
  UpdateUser: jest.fn(),
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn().mockResolvedValue("newHashedPassword"),
}));

jest.mock("../middleWare/uploads", () => ({
  single: () => (req, res, next) => {
    req.file = null;
    next();
  },
}));

jest.mock("../middleWare/verifyToken", () => (req, res, next) => {
  req.user = { id: 1 };
  next();
});

const request = require("supertest");
const app = require("../server");
const { UpdateUser } = require("../model/userModel");
const bcrypt = require("bcrypt");

describe("PUT /api/Update/:id", () => {

  afterEach(() => { jest.clearAllMocks(); });

  test("should return 200 and update user successfully", async () => {
    const mockUpdatedUser = { id: 1, email: "john@example.com" };
    UpdateUser.mockResolvedValue(mockUpdatedUser);

    const res = await request(app)
      .put("/api/Update/1")
      .send({ email: "john@example.com", password: "password123" });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("updated successfully");
    expect(res.body.user).toEqual(mockUpdatedUser);
  });

  test("should return 200 and hash password when password is provided", async () => {
    const mockUpdatedUser = { id: 1, email: "john@example.com" };
    UpdateUser.mockResolvedValue(mockUpdatedUser);

    const res = await request(app)
      .put("/api/Update/1")
      .send({ email: "john@example.com", password: "newpassword123" });

    expect(res.statusCode).toBe(200);
    expect(bcrypt.hash).toHaveBeenCalledTimes(1);
    expect(bcrypt.hash).toHaveBeenCalledWith("newpassword123", 10);
  });

  test("should call UpdateUser with correct arguments", async () => {
    const mockUpdatedUser = { id: 3, email: "jane@example.com" };
    UpdateUser.mockResolvedValue(mockUpdatedUser);

    await request(app)
      .put("/api/Update/3")
      .send({ email: "jane@example.com", password: "password123" });

    expect(UpdateUser).toHaveBeenCalledTimes(1);
    expect(UpdateUser).toHaveBeenCalledWith("3", "jane@example.com", "newHashedPassword");
  });

});