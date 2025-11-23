import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const researchSchema = z.object({
  query: z.string().min(1, "Please enter a research topic"),
});

type ResearchForm = z.infer<typeof researchSchema>;

interface ResearchResponse {
  content: string;
  citations: string[];
}

export default function ContentResearchPage() {
  const [response, setResponse] = useState<ResearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<ResearchForm>({
    resolver: zodResolver(researchSchema),
    defaultValues: {
      query: "",
    },
  });

  const onSubmit = async (data: ResearchForm) => {
    setIsLoading(true);
    try {
      console.log("Starting research request:", data);
      const response = await fetch("/api/content-research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(data),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response");
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Research request failed: ${response.statusText}`);
      }

      const result = await response.json();
      console.log("Research response:", result);
      setResponse(result);
      toast({
        title: "Success",
        description: "Research completed successfully!",
      });
    } catch (error) {
      console.error("Research error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to complete research",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Content Research</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Research Topic
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="query"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What would you like to research?</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter your research topic or question..."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Researching...
                  </>
                ) : (
                  "Start Research"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {response && (
        <Card>
          <CardHeader>
            <CardTitle>Research Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="prose prose-stone dark:prose-invert">
              {response.content.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            {response.citations?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Sources</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {response.citations.map((citation, index) => (
                    <li key={index}>
                      <a
                        href={citation}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        {citation}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}