import { jest } from "@jest/globals";
import express from "express";
import request from "supertest";
import bcrypt from "bcrypt";

const mockUser = {
    findOne: jest.fn(),
    create: jest.fn()
};

jest.unstable_mockModule("../model/User.js", () => ({
    default: mockUser
}));

const { default: authRoutes } = await import("../routes/authRoutes.js");

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);

describe("POST /api/auth/register", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("registers a user and returns the public user fields", async () => {
        mockUser.findOne.mockResolvedValue(null);
        mockUser.create.mockImplementation(async (user) => ({
            _id: "user-123",
            ...user
        }));

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "  TEST@example.com ",
                password: "password123"
            });

        expect(response.status).toBe(201);
        expect(response.body).toEqual({
            message: "User registered successfully",
            user: {
                id: "user-123",
                name: "Test User",
                email: "test@example.com",
                role: "user"
            }
        });

        const [createdUser] = mockUser.create.mock.calls[0];
        expect(createdUser.email).toBe("test@example.com");
        expect(await bcrypt.compare("password123", createdUser.password)).toBe(true);
    });

    test("rejects requests missing required fields", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ name: "Test User" });

        expect(response.status).toBe(400);
        expect(mockUser.findOne).not.toHaveBeenCalled();
        expect(mockUser.create).not.toHaveBeenCalled();
    });

    test("rejects an email that is already registered", async () => {
        mockUser.findOne.mockResolvedValue({ _id: "existing-user" });

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "test@example.com",
                password: "password123"
            });

        expect(response.status).toBe(409);
        expect(response.body.message).toBe("User with this email already exists");
        expect(mockUser.create).not.toHaveBeenCalled();
    });

    test("should reject registration without password ",async() =>{
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "testuser@example.com"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Name, email, password, and a valid role are required"
        );
    });

    test("should reject registration with duplicate email", async ()=> {
        mockUser.findOne.mockResolvedValue({ email: "testuser@example.com" });
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "testuser@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe("User with this email already exists");
    });

    test("should reject incorrect password during login", async () => {
        mockUser.findOne.mockResolvedValue({
            email: "testuser@example.com",
            password: await bcrypt.hash("password123", 10)
        });
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "wrongpassword"
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe("Invalid email or password");
    });

});