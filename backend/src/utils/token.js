import jsonwebtoken from 'jsonwebtoken';
import { env } from '../config/env.js';

export const generateToken=(user)=>{
    const token=jsonwebtoken.sign({
        userId:user._id,
    },
    env.JWT_SECRET,
    {expiresIn:env.JWT_ACCESS_EXPIRES_IN}
    )
    return token;
};

export const verifyToken=(token)=>{
    return jsonwebtoken.verify(token, env.JWT_SECRET);
}