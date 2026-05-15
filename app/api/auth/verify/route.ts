import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import bcrypt from "bcryptjs";
import { mapUserToAuthData } from "@/lib/auth-utils";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(null, { status: 400 });
    }

    await connectToDB();

    const user = await User.findOne({ email, deletedAt: null });
    if (!user?.isActive) {
      return NextResponse.json(null, { status: 401 });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return NextResponse.json(null, { status: 401 });
    }

    return NextResponse.json(mapUserToAuthData(user));
  } catch (error) {
    return NextResponse.json(null, { status: 500 });
  }
}
