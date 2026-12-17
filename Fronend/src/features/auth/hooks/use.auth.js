import { useContext } from "react";
import { AuthContext } from "../auth.context.jsx";
import { loginUser, registerUser,profileUser,logoutUser} from "../services/auth.api.js";

export const useAuth = () => {

    const context = useContext(AuthContext);
    const { user, setUser, loading, setLoading } = context;

    const handleLogin = async ({ email, password }) => {
        try{
            setLoading(true);
            const data = await loginUser({ email, password });
            setUser(data.user);

        }catch(err){
            throw err;
        }finally{

            setLoading(false);
        }
    }
    const handleRegister = async ({ username, email, password }) => {
        try{
            setLoading(true);
            const data = await registerUser({ username, email, password });
            setUser(data.user);
        }catch(err){
            throw err;
        }finally{  
        setLoading(false);
        }
    }

    const handleLogout = async () => {
        try{
            setLoading(true);
            await logoutUser();
            setUser(null);
        }catch(err){}
        finally{
            setLoading(false);
        }
    }

    const handleProfile = async () => {
        try{
            setLoading(true);
            const data = await profileUser();
            setUser(data.user);
        }catch(err){}
        finally{
            setLoading(false);
        }
    }

    return {
        user,
        loading,
        handleLogin,
        handleRegister,
        handleLogout,
        handleProfile
    }
}