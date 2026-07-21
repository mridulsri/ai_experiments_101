"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = exports.getUsers = void 0;
const promises_1 = __importDefault(require("node:fs/promises"));
const userDB = async () => {
    const users = await import("../data/users.json", {
        with: { type: "json" },
    }).then((module) => module.default);
    return users;
};
const createUser = async (input) => {
    const users = await userDB();
    const newUser = { id: users.length + 1, ...input };
    users.push(newUser);
    await promises_1.default.writeFile("./src/data/users.json", JSON.stringify(users, null, 2));
    return newUser.id;
};
exports.createUser = createUser;
const getUsers = async () => {
    const users = await userDB();
    return users;
};
exports.getUsers = getUsers;
const getUserById = async (id) => {
    const users = await userDB();
    return users.find((user) => user.id === id);
};
