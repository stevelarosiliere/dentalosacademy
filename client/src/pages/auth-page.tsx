import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, InsertUser } from "@shared/schema";
import { useLocation } from "wouter";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import AnoAI from "@/components/ui/animated-shader-background";
import creatorOSLogoNew from "@/assets/creator-os-logo-new.png";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, navigate] = useLocation();
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      console.log("User authenticated, redirecting to upload-schedule");
      // Use direct window location change for more reliable redirection
      window.location.href = "/upload-schedule";
    }
  }, [user]);

  const loginForm = useForm({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      email: "",
    },
  });

  // If loading, show loading state
  if (loginMutation.isPending || registerMutation.isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-border" />
      </div>
    );
  }

  const handleLoginSubmit = async (data: { username: string; password: string }) => {
    console.log("Attempting login...");
    await loginMutation.mutateAsync(data);
  };

  const handleRegisterSubmit = async (data: InsertUser) => {
    console.log("Attempting registration...");
    await registerMutation.mutateAsync(data);
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 relative">
      <AnoAI />
      <div className="flex items-center justify-center p-8 relative z-10">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <Tabs defaultValue="login">
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <div className="mb-6 text-center">
                  <img 
                    src={creatorOSLogoNew} 
                    alt="Dental OS Austin Logo" 
                    className="h-36 w-36 object-contain mx-auto mb-4"
                  />
                </div>
                <Form {...loginForm}>
                  <form
                    onSubmit={loginForm.handleSubmit(handleLoginSubmit)}
                    className="space-y-4"
                  >
                    <Input
                      placeholder="Username"
                      {...loginForm.register("username")}
                    />
                    <div className="relative">
                      <Input
                        type={showLoginPassword ? "text" : "password"}
                        placeholder="Password"
                        {...loginForm.register("password")}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                        <span className="sr-only">
                          {showLoginPassword ? "Hide password" : "Show password"}
                        </span>
                      </Button>
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Login
                    </Button>
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="link"
                        className="text-sm text-muted-foreground hover:text-primary"
                        onClick={() => window.location.href = "/forgot-password"}
                      >
                        Forgot your password?
                      </Button>
                    </div>
                  </form>
                </Form>
              </TabsContent>

              <TabsContent value="register">
                <div className="mb-6 text-center">
                  <img 
                    src={creatorOSLogoNew} 
                    alt="Dental OS Austin Logo" 
                    className="h-36 w-36 object-contain mx-auto mb-4"
                  />
                </div>
                <Form {...registerForm}>
                  <form
                    onSubmit={registerForm.handleSubmit(handleRegisterSubmit)}
                    className="space-y-4"
                  >
                    <Input
                      placeholder="Username"
                      {...registerForm.register("username")}
                    />
                    <Input
                      placeholder="Email"
                      type="email"
                      {...registerForm.register("email")}
                    />
                    <div className="relative">
                      <Input
                        type={showRegisterPassword ? "text" : "password"}
                        placeholder="Password"
                        {...registerForm.register("password")}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      >
                        {showRegisterPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                        <span className="sr-only">
                          {showRegisterPassword ? "Hide password" : "Show password"}
                        </span>
                      </Button>
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={registerMutation.isPending}
                    >
                      {registerMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Sign Up
                    </Button>
                  </form>
                </Form>
              </TabsContent>

            </Tabs>
          </CardContent>
        </Card>
      </div>

      <div className="hidden md:flex flex-col justify-center p-8 bg-primary text-primary-foreground">
        <div className="max-w-md mx-auto">
          <img 
            src={creatorOSLogoNew} 
            alt="Dental OS Austin Logo" 
            className="h-36 w-36 object-contain mx-auto mb-6"
          />
          <h1 className="text-4xl font-bold mb-4">Dental OS Austin</h1>
          <p className="text-lg opacity-90">
            Social media management platform for dental practices in Austin.
          </p>
        </div>
      </div>
    </div>
  );
}