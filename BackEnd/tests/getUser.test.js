const { getUsers } = require("../controller/userController"); 
const { getAllUser, searchUser } = require("../model/userModel");

jest.mock("../model/userModel", () => ({
  getAllUser: jest.fn(),
  searchUser: jest.fn(),
}));

describe("Controller Test: getUsers", () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
        req = {
      query: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  test("should call getAllUser and return users when no search query is present", async () => {
    const mockUsers = [{ id: 1, email: "john@example.com" }];
    getAllUser.mockResolvedValue(mockUsers);

    await getUsers(req, res);

    expect(getAllUser).toHaveBeenCalledTimes(1);
    expect(searchUser).not.toHaveBeenCalled();
    
    expect(res.json).toHaveBeenCalledWith({
      message: "Sucessfull", 
      user: mockUsers,
    });
  });

  test("should call searchUser and return filtered users when search query is present", async () => {
    const mockUsers = [{ id: 2, email: "jane@example.com" }];
    req.query.search = "jane"; 
    searchUser.mockResolvedValue(mockUsers);

    await getUsers(req, res);

    expect(searchUser).toHaveBeenCalledTimes(1);
    expect(searchUser).toHaveBeenCalledWith("jane");
    expect(getAllUser).not.toHaveBeenCalled();
    
    expect(res.json).toHaveBeenCalledWith({
      message: "Sucessfull",
      user: mockUsers,
    });
  });

  test("should return 500 when database throws an error", async () => {
    getAllUser.mockRejectedValue(new Error("Database connection failed"));

    await getUsers(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Unsucessfull fetch",
      e: "Database connection failed",
    });
  });

});