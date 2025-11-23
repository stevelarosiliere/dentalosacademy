import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Loader2, User2, PenTool } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ClonedVoice {
  id: string;
  name: string;
  voice_engine?: string;
  type: "public" | "personal";
  userId?: string;
}

const ghostwriterSchema = z.object({
  prompt: z.string().min(1, "Please enter a story topic or idea"),
  voiceId: z.string().min(1, "Please select a voice"),
  scriptLength: z.number().min(500).max(8000),
});

type GhostwriterForm = z.infer<typeof ghostwriterSchema>;

interface GeneratedScript {
  content: string;
  voiceName: string;
}

export default function CelebGhostwriterPage() {
  const [generatedScript, setGeneratedScript] = useState<GeneratedScript | null>(null);
  const { toast } = useToast();

  const form = useForm<GhostwriterForm>({
    resolver: zodResolver(ghostwriterSchema),
    defaultValues: {
      prompt: "",
      voiceId: "",
      scriptLength: 1000,
    },
  });

  // Fetch available voices
  const { data: voices, isLoading: loadingVoices } = useQuery<ClonedVoice[]>({
    queryKey: ["/api/voices"],
  });

  // Group voices by type
  const groupedVoices = voices?.reduce((acc: Record<string, ClonedVoice[]>, voice) => {
    const type = voice.type || "public";
    if (!acc[type]) acc[type] = [];
    acc[type].push(voice);
    return acc;
  }, {}) ?? { public: [], personal: [] };

  const generateScript = useMutation({
    mutationFn: async (data: GhostwriterForm) => {
      const selectedVoice = voices?.find(v => v.id === data.voiceId);
      if (!selectedVoice) {
        throw new Error("Selected voice not found");
      }

      const response = await fetch("/api/ghostwriter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          voiceName: selectedVoice.name
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.text();
        try {
          const parsedError = JSON.parse(errorData);
          throw new Error(parsedError.message || 'Failed to generate script');
        } catch (e) {
          throw new Error(errorData || `Request failed with status ${response.status}`);
        }
      }

      try {
        const result = await response.json();
        return {
          content: result.content,
          voiceName: selectedVoice.name
        };
      } catch (e) {
        throw new Error('Invalid response format from server');
      }
    },
    onSuccess: (response) => {
      setGeneratedScript(response);
      toast({
        title: "Success",
        description: "Script generated successfully!",
      });
    },
    onError: (error: Error) => {
      console.error("Generate script error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to generate script. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: GhostwriterForm) => {
    generateScript.mutate(data);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Celebrity Ghostwriter</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PenTool className="h-5 w-5" />
            Generate Script
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What's your story about?</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter your story topic or idea..."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="scriptLength"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Script Length (tokens)</FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        <Slider
                          min={500}
                          max={8000}
                          step={100}
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>500</span>
                          <span>{field.value}</span>
                          <span>8000</span>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="border rounded-lg p-4">
                <FormField
                  control={form.control}
                  name="voiceId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select a Voice</FormLabel>
                      <FormControl>
                        {loadingVoices ? (
                          <div className="flex items-center justify-center py-4">
                            <Loader2 className="h-6 w-6 animate-spin" />
                          </div>
                        ) : (
                          <RadioGroup
                            value={field.value}
                            onValueChange={field.onChange}
                            className="space-y-6"
                          >
                            {Object.entries(groupedVoices).map(([type, voiceList]) => (
                              voiceList.length > 0 && (
                                <div key={type} className="space-y-3">
                                  <div className="flex items-center space-x-2">
                                    <h4 className="text-base font-medium">
                                      {type === "public" ? "Public Voices" : "My Voices"}
                                    </h4>
                                    <Separator className="flex-1" />
                                  </div>
                                  <ScrollArea className="h-[200px] pr-4">
                                    <div className="grid grid-cols-2 gap-2">
                                      {voiceList.map((voice) => (
                                        <div
                                          key={voice.id}
                                          className="flex items-center space-x-2 p-2 rounded-lg hover:bg-accent"
                                        >
                                          <RadioGroupItem value={voice.id} id={voice.id} />
                                          <User2 className={`h-4 w-4 ${type === "personal" ? "text-primary" : "text-muted-foreground"}`} />
                                          <Label htmlFor={voice.id} className="flex-1 cursor-pointer">
                                            {voice.name}
                                          </Label>
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                </div>
                              )
                            ))}
                          </RadioGroup>
                        )}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                disabled={generateScript.isPending}
                className="w-full"
              >
                {generateScript.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Script...
                  </>
                ) : (
                  "Generate Script"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {generatedScript && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Script for {generatedScript.voiceName}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-stone dark:prose-invert max-w-none">
              {generatedScript.content.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}