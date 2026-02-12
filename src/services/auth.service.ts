import User from "../models/User";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const registerUser = async (name: string, email: string, password: string) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
        name,
        email,
        password: hashedPassword
    });

    return user;
};

const loginUser = async (email: string, password: string) => {
    const user = await User.findOne({ email });

    if (!user) {
        throw new Error("Invalid credentials");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        throw new Error("Invalid credentials");
    }

    const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET as string,
        { expiresIn: "7d" }
    );

    return {
        user: {
            _id: user._id,
            name: user.name,
            email: user.email
        },
        token
    };
};

export { registerUser, loginUser };
