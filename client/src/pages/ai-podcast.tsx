import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
// B2B app - Removed subscription imports

const formSchema = z.object({
  transcript: z.string().min(1, "Podcast transcript is required"),
  voice1: z.string().min(1, "Host 1 voice is required"),
  voice2: z.string().min(1, "Host 2 voice is required"),
});

const standardVoices = [
  { id: "s3://voice-cloning-zero-shot/baf1ef41-36b6-428c-9bdf-50ba54682bd8/original/manifest.json", name: "Angelo (US Male)", accent: "US", gender: "M" },
  { id: "s3://voice-cloning-zero-shot/65977f5e-a22a-4b36-861b-ecede19bdd65/original/manifest.json", name: "Arsenio (African American Male)", accent: "US African American", gender: "M" },
  { id: "s3://voice-cloning-zero-shot/1591b954-8760-41a9-bc58-9176a68c5726/original/manifest.json", name: "Cillian (Irish Male)", accent: "Irish", gender: "M" },
  { id: "s3://voice-cloning-zero-shot/677a4ae3-252f-476e-85ce-eeed68e85951/original/manifest.json", name: "Timo (US Male)", accent: "US", gender: "M" },
  { id: "s3://voice-cloning-zero-shot/b27bc13e-996f-4841-b584-4d35801aea98/original/manifest.json", name: "Dexter (US Male)", accent: "US", gender: "M" },
  { id: "s3://voice-cloning-zero-shot/29dd9a52-bd32-4a6e-bff1-bbb98dcc286a/original/manifest.json", name: "Miles (African American Male)", accent: "US African American", gender: "M" },
  { id: "s3://voice-cloning-zero-shot/71cdb799-1e03-41c6-8a05-f7cd55134b0b/original/manifest.json", name: "Briggs (Southern Male)", accent: "US Southern", gender: "M" },
  { id: "s3://voice-cloning-zero-shot/e040bd1b-f190-4bdb-83f0-75ef85b18f84/original/manifest.json", name: "Deedee (African American Female)", accent: "US African American", gender: "F" },
  { id: "s3://voice-cloning-zero-shot/831bd330-85c6-4333-b2b4-10c476ea3491/original/manifest.json", name: "Nia (US Female)", accent: "US", gender: "F" },
  { id: "s3://voice-cloning-zero-shot/adb83b67-8d75-48ff-ad4d-a0840d231ef1/original/manifest.json", name: "Inara (African American Female)", accent: "US African American", gender: "F" },
  { id: "s3://voice-cloning-zero-shot/b0aca4d7-1738-4848-a80b-307ac44a7298/original/manifest.json", name: "Constanza (Latin American Female)", accent: "US Latin American", gender: "F" },
];

const sampleDialogue = `Host 1: Welcome to our podcast! Today we're discussing the future of AI technology.
Host 2: Absolutely! It's an exciting topic that's changing rapidly.
Host 1: What aspects of AI do you find most intriguing?
Host 2: The way it's transforming creative industries is fascinating.
Host 1: Could you elaborate on that?
Host 2: Sure! From generating art to composing music, AI is opening new possibilities.
Host 1: That's true. What about concerns over AI replacing human creativity?
Host 2: It's more about augmentation than replacement, I think.
Host 1: Interesting perspective. How do you see this evolving?
Host 2: I believe we'll see more human-AI collaboration in the future.`;

export default function AIPodcastPage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // B2B app - All users have enterprise access
  const subscription = { planType: "enterprise" };
  const isFreePlan = false;

  if (isFreePlan) {
    return (
      <div className="container mx-auto py-6 bg-background">
        <Card className="p-6">
          <div className="flex flex-col items-center justify-center space-y-4">
            <Lock className="h-12 w-12 text-muted-foreground" />
            <h2 className="text-2xl font-bold text-center">Pro Feature</h2>
            <p className="text-center text-muted-foreground max-w-md">
              AI Podcast Generator is available for Pro and Enterprise subscribers.
              Upgrade your plan to access this feature.
            </p>
            <Button
              onClick={() => setLocation("/home#pricing")}
              className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
            >
              Upgrade to Pro
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      transcript: "",
      voice1: "",
      voice2: "",
    },
  });

  const transcriptValue = form.watch("transcript");
  const tokenCount = Math.ceil((transcriptValue?.length || 0) / 4);
  const maxTokens = 10000;
  const isOverLimit = tokenCount > maxTokens;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsGenerating(true);
    try {
      console.log('Sending request to generate podcast:', {
        ...values,
        transcript: values.transcript.substring(0, 100) + '...'
      });

      const response = await fetch("/api/podcast/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const text = await response.text();
      console.log('Raw API response:', text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (parseError) {
        console.error('Error parsing API response:', parseError);
        throw new Error('Invalid response format from server');
      }

      if (!response.ok) {
        if (data.requiresUpgrade) {
          toast({
            variant: "destructive",
            title: "Pro Feature",
            description: "AI Podcast generation requires a Pro or Enterprise subscription. Please upgrade to continue.",
          });
          return;
        }
        throw new Error(data.error || data.details || 'Failed to generate podcast');
      }

      if (data.url) {
        setGeneratedAudioUrl(data.url);
        toast({
          title: "Success",
          description: "Podcast generated successfully!",
        });
      } else {
        throw new Error('No audio URL in response');
      }
    } catch (error) {
      console.error("Error generating podcast:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate podcast",
      });
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="container mx-auto py-6 bg-background">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">AI Podcast Generator</h1>
          <p className="mt-2 text-muted-foreground">
            Create engaging podcast conversations between two AI hosts using PlayDialog technology.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="p-6 bg-card dark:bg-zinc-950 border-border">
              <div className="grid gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="voice1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Host 1 Voice</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a voice" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {standardVoices.map((voice) => (
                              <SelectItem key={voice.id} value={voice.id}>
                                {voice.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="voice2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Host 2 Voice</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a voice" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {standardVoices.map((voice) => (
                              <SelectItem key={voice.id} value={voice.id}>
                                {voice.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="transcript"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Podcast Transcript</FormLabel>
                      <FormControl>
                        <div className="space-y-2">
                          <Textarea
                            placeholder="Enter your podcast transcript..."
                            className="min-h-[300px] font-mono dark:bg-zinc-950 dark:text-gray-200"
                            {...field}
                          />
                          <div className={`text-sm ${isOverLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
                            {tokenCount.toLocaleString()}/{maxTokens.toLocaleString()} tokens
                          </div>
                        </div>
                      </FormControl>
                      <FormDescription>
                        Format: "Host 1: [text]" for first speaker, "Host 2: [text]" for second speaker.
                        <Button
                          type="button"
                          variant="link"
                          className="pl-2"
                          onClick={() => form.setValue("transcript", sampleDialogue)}
                        >
                          Use sample dialogue
                        </Button>
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="mt-6">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isGenerating || isOverLimit}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Podcast...
                    </>
                  ) : (
                    <>Generate Podcast</>
                  )}
                </Button>
              </div>
            </Card>
          </form>
        </Form>

        {generatedAudioUrl && (
          <Card className="p-6 bg-card dark:bg-zinc-950 border-border">
            <h2 className="text-xl font-semibold mb-4 text-foreground">Generated Podcast</h2>
            <audio controls className="w-full">
              <source src={generatedAudioUrl} type="audio/mp3" />
              Your browser does not support the audio element.
            </audio>
          </Card>
        )}
      </div>
    </div>
  );
}