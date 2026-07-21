 
import fs from "node:fs/promises";

const userDB = async () => {
  const users = await import("../data/users.json", {
        with: { type: "json" },
      }).then((module) => module.default);
  return users;
}

const createUser = async (input: {
  name: string;
  email: string;
  address: string;
  phone: string;
}) => {
  const users = await userDB();
  const newUser = { id: users.length + 1, ...input };
  users.push(newUser);
  await fs.writeFile("./src/data/users.json", JSON.stringify(users, null, 2));
  return newUser.id;
};

const getUsers = async () => {
  const users = await userDB();
  return users;
};

const getUserById = async (id: number) => {
  const users = await userDB();
  return users.find((user) => user.id === id);
}


export { getUsers, createUser };

