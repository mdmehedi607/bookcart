import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BASE_URL, useForgotPasswordMutation, useLoginMutation, useRegisterMutation } from "@/Store/api";
import { authStatus, toggleLoginDialog } from "@/Store/Slice/userSlice";
import {} from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";

interface logInProps {
  isLoginOpen: boolean;
  setIsLoginOpen: (open: boolean) => void;
}
interface loginFormData {
  email: string;
  password: string;
}
interface signupFormData {
  name: string;
  email: string;
  password: string;
  agreeTerms: boolean;
}
interface forgotPasswordFormData {
  email: string;
}
const AuthPage: React.FC<logInProps> = ({ isLoginOpen, setIsLoginOpen }) => {
  const [currentTab, setCurrentTab] = useState<"login" | "signup" | "forgot">(
    "login"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordSuccess, setForgotPasswordSuccess] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);

  const [register] = useRegisterMutation();
  const [login] = useLoginMutation();
  const [forgotPassword] = useForgotPasswordMutation();
  const dispatch = useDispatch();
  const router = useRouter()

  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginError },
  } = useForm<loginFormData>();

  const {
    register: registerSignup,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupError },
  } = useForm<signupFormData>();

  const {
    register: registerForgotPassword,
    handleSubmit: handleForgotPasswordSubmit,
    formState: { errors: forgotPasswordError },
  } = useForm<forgotPasswordFormData>();

  const onSubmitSignUp = async(data:signupFormData)=>{
      setSignupLoading(true);
      try {
        const {name, email, password} = data;
         const result = await register({name,email,password}).unwrap();
         if(result.success){
          toast.success('Verification code send to email successfully, please verivy your email');
          dispatch(toggleLoginDialog())
         }
      } catch (error) {
        toast.error('Email already registered')
      }
      finally{
        setSignupLoading(false);
      }
  }

   const onSubmitLogin = async(data:loginFormData)=>{
      setLoginLoading(true);
      try {
         const result = await login(data).unwrap();
         if(result.success){
          toast.success('User Login Successfully');
          dispatch(toggleLoginDialog());
          dispatch(authStatus());
          window.location.reload();
         }
      } catch (error) {
        toast.error('Email or Password is incorrect');
      }
      finally{
        setLoginLoading(false);
      }
  }
    const handleGoogleLogin = async()=>{
      setGoogleLoading(true);
       dispatch(toggleLoginDialog());
      try {
        router.push(`${BASE_URL}/auth/google`)
        dispatch(authStatus())
        setTimeout(()=>{
          toast.success("Google login successfully");
          setIsLoginOpen(false);
        },3000);
      } catch (error) {
        toast.error('Email or Password is incorrect');
      }
      finally{
         setGoogleLoading(false);
      }
  }
     const onSubmitForgotPassword = async(data:forgotPasswordFormData)=>{
      setForgotPasswordLoading(true);
      try {
         const result = await forgotPassword(data.email).unwrap();
         if(result.success){
          toast.success('Password reset link send to your email successfully');
          setForgotPasswordSuccess(true);
         }
      } catch (error) {
        toast.error('Failed to send the password reset link to email, please try again later');
      }
      finally{
        setForgotPasswordLoading(false);
      }
  }
  return (
    <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
      <DialogContent className="sm:max-w-[425px] p-6">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold mb-4">
            Welcome to BookCart
          </DialogTitle>
          <Tabs
            value={currentTab}
            onValueChange={(value) =>
              setCurrentTab(value as "login" | "signup" | "forgot")
            }
          >
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
              <TabsTrigger value="forgot">Forgot</TabsTrigger>
            </TabsList>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <TabsContent value="login" className="space-y-4">
                  <form onSubmit={handleLoginSubmit(onSubmitLogin)} className="space-y-4">
                    <div className="relative">
                      <Input
                        {...registerLogin("email", {
                          required: "Email is required",
                        })}
                        placeholder="Email"
                        type="email"
                        className="pl-10"
                      />
                      <Mail
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                        size={20}
                      />
                    </div>
                    {loginError.email && (
                      <p className="text-red-500 text-sm">
                        {loginError.email.message}
                      </p>
                    )}
                    <div className="relative">
                      <Input
                        {...registerLogin("password", {
                          required: "Password is required",
                        })}
                        placeholder="Password"
                        type={showPassword ? "text" : "password"}
                        className="pl-10"
                      />
                      <Lock
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                        size={20}
                      />
                      {showPassword ? (
                        <EyeOff
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer"
                          size={20}
                          onClick={() => setShowPassword(false)}
                        />
                      ) : (
                        <Eye
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer"
                          size={20}
                          onClick={() => setShowPassword(true)}
                        />
                      )}
                    </div>
                    {loginError.password && (
                      <p className="text-red-500 text-sm">
                        {loginError.password.message}
                      </p>
                    )}
                    <Button type="submit" className="w-full font-bold">
                      {loginLoading ? (
                        <Loader2 className="animate-spin mr-2" size={20} />
                      ) : (
                        "Login"
                      )}
                    </Button>
                  </form>
                  <div className="flex items-center my-4">
                    <div className="flex-1 h-px bg-gray-300"></div>
                    <p className="mx-2 text-gray-500 text-sm">Or</p>
                    <div className="flex-1 h-px bg-gray-300"></div>
                  </div>
                  <Button onClick={handleGoogleLogin} className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50">
                    {googleLoading ? (
                      <>
                        <Loader2 className="animate-spin mr-2" size={20} />
                        Login with Google...
                      </>
                    ) : (
                      <>
                        <Image
                          src="/icons/google.svg"
                          alt="google"
                          width={20}
                          height={20}
                        />
                        Login with Google
                      </>
                    )}
                  </Button>
                </TabsContent>
                <TabsContent value="signup" className="space-y-4">
                  <form onSubmit={handleSignupSubmit(onSubmitSignUp)} className="space-y-4">
                    <div className="relative">
                      <Input
                        {...registerSignup("name", {
                          required: "Name is required",
                        })}
                        placeholder="Name"
                        type="text"
                        className="pl-10"
                      />
                      <User
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                        size={20}
                      />
                    </div>
                    {signupError.name && (
                      <p className="text-red-500 text-sm">
                        {signupError.name.message}
                      </p>
                    )}
                    <div className="relative">
                      <Input
                        {...registerSignup("email", {
                          required: "Email is required",
                        })}
                        placeholder="Email"
                        type="email"
                        className="pl-10"
                      />
                      <Mail
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                        size={20}
                      />
                    </div>
                    {signupError.email && (
                      <p className="text-red-500 text-sm">
                        {signupError.email.message}
                      </p>
                    )}
                    <div className="relative">
                      <Input
                        {...registerSignup("password", {
                          required: "Password is required",
                        })}
                        placeholder="Password"
                        type={showPassword ? "text" : "password"}
                        className="pl-10"
                      />
                      <Lock
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                        size={20}
                      />
                      {showPassword ? (
                        <EyeOff
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer"
                          size={20}
                          onClick={() => setShowPassword(false)}
                        />
                      ) : (
                        <Eye
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer"
                          size={20}
                          onClick={() => setShowPassword(true)}
                        />
                      )}
                    </div>
                    {signupError.password && (
                      <p className="text-red-500 text-sm">
                        {signupError.password.message}
                      </p>
                    )}
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        {...registerSignup("agreeTerms", {
                          required: "You must agree to the terms and condition",
                        })}
                        className="mr-2"
                      />
                      <label className="text-sm text-gray-700">
                        I agree to the terms & condition.
                      </label>
                    </div>
                    {signupError.agreeTerms && (
                      <p className="text-red-500 text-sm">
                        {signupError.agreeTerms.message}
                      </p>
                    )}
                    <Button type="submit" className="w-full font-bold">
                      {signupLoading ? (
                        <Loader2 className="animate-spin mr-2" size={20} />
                      ) : (
                        "Sign Up"
                      )}
                    </Button>
                  </form>
                </TabsContent>
                <TabsContent value="forgot" className="space-y-4">
                  {!forgotPasswordSuccess ? (
                    <form className="space-y-4" onSubmit={handleForgotPasswordSubmit(onSubmitForgotPassword)}>
                      <div className="relative">
                        <Input
                          {...registerForgotPassword("email", {
                            required: "Email is required",
                          })}
                          placeholder="Email"
                          type="email"
                          className="pl-10"
                        />
                        <Mail
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                          size={20}
                        />
                      </div>
                      {forgotPasswordError.email && (
                        <p className="text-red-500 text-sm">
                          {forgotPasswordError.email.message}
                        </p>
                      )}

                      <Button type="submit" className="w-full font-bold">
                        {forgotPasswordLoading ? (
                          <Loader2 className="animate-spin mr-2" size={20} />
                        ) : (
                          "Send Reset link"
                        )}
                      </Button>
                    </form>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center space-x-4"
                    >
                      <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                      <h3 className="text-xl font-semibold text-gray-700">
                        Reset link send
                      </h3>
                      <p className="text-gray-500 mb-2">
                        We've sent a password reset link to your email. Please
                        check your inbox and follow the instructions to reset
                        your password
                      </p>
                      <Button onClick={()=>setForgotPasswordSuccess(false)} className="w-full">
                        Send Another Link to Email
                      </Button>
                    </motion.div>
                  )}
                </TabsContent>
              </motion.div>
            </AnimatePresence>
          </Tabs>
          <p className="text-sm text-center mt-2 text-gray-600">
          By clicking "agree", you agree to our {" "}
          <Link href="/terms-of-use" className="text-blue-500 hover:underline">
           Terms of Use
          </Link>, {" "}
          <Link href="/privacy-policy" className="text-blue-500 hover:underline">
           Privacy Policy
          </Link>
          </p>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

export default AuthPage;
