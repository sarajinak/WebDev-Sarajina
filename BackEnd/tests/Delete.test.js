jest.mock("../model/userModel", () => ({
  DeleteUserById: jest.fn(),
}));

jest.mock("../middleWare/verifyToken", () => (req, res, next) => {
  req.user = { id: 1 };
  next();
});

const request = require("supertest");
const app = require("../server");
const { DeleteUserById } = require("../model/userModel");

describe("DELETE /api/DeleteId/:id", () => {

  afterEach(() => { jest.clearAllMocks(); });

  test("should return 200 and delete user successfully", async () => {
    DeleteUserById.mockResolvedValue({ id: 1, email: "john@example.com" });
    
    const res = await request(app).delete("/api/DeleteId/1");
    
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("successfully fetched");
    expect(res.body.user).toEqual({ id: 1, email: "john@example.com" });
  });

  test("should return 404 if user to delete is not found", async () => {
    DeleteUserById.mockResolvedValue(null);
    
    const res = await request(app).delete("/api/DeleteId/999");
    
    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("user not found");
  });

  test("should return 500 if database throws an error", async () => {
    DeleteUserById.mockRejectedValue(new Error("Database error"));
    
    const res = await request(app).delete("/api/DeleteId/1");
    
    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe("unsuccessful");
  });

});