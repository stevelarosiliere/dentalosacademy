import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Upload, Camera, ArrowLeft, Download, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface TrainingJob {
  id: string;
  modelName: string;
  triggerWord: string;
  description: string;
  status: string;
  steps: number;
  learningRate: number;
  batchSize: number;
  createdAt: string;
  modelTarUrl?: string;
}

export default function CustomImageTrainerPage() {
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [destination] = useState("kevinbadi/interesting");
  const [triggerWord, setTriggerWord] = useState("TOK");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: trainings, isLoading: trainingsLoading } = useQuery({
    queryKey: ["/api/custom-image-training"],
    refetchInterval: 5000,
  });

  const startTrainingMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return await apiRequest("/api/custom-image-training/start", {
        method: "POST",
        body: data,
      });
    },
    onSuccess: () => {
      toast({
        title: "Training Started",
        description: "Your custom image model training has begun!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/custom-image-training"] });
      setSelectedFiles(null);
      setTriggerWord("TOK");
    },
    onError: (error: any) => {
      toast({
        title: "Training Failed",
        description: error.message || "Failed to start training",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === "application/zip" || file.name.endsWith('.zip')) {
        setSelectedFiles(files);
      } else {
        toast({
          title: "Invalid File Type",
          description: "Please upload a ZIP file containing your training images",
          variant: "destructive",
        });
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFiles || selectedFiles.length === 0) {
      toast({
        title: "No Files Selected",
        description: "Please select a ZIP file containing your training images",
        variant: "destructive",
      });
      return;
    }

    if (!triggerWord.trim()) {
      toast({
        title: "Missing Trigger Word",
        description: "Please enter a trigger word for your model",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('destination', destination);
    formData.append('triggerWord', triggerWord);
    formData.append('trainingImages', selectedFiles[0]);

    startTrainingMutation.mutate(formData);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/active-ai-agents">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to AI Agents
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Camera className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Custom Image Trainer</h1>
              <p className="text-gray-600 dark:text-gray-300">Train custom LoRA models with your own images</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Training Form */}
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Start New Training
              </CardTitle>
              <CardDescription>
                Upload your training images and configure your custom model
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Destination - Fixed Field */}
                <div className="space-y-2">
                  <Label htmlFor="destination">Destination Model</Label>
                  <Input
                    id="destination"
                    value={destination}
                    disabled
                    className="bg-gray-50 dark:bg-gray-800"
                  />
                  <p className="text-sm text-gray-500">
                    The trained model will be added to Replicate as a new version of the kevinbadi/interesting model.
                  </p>
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <Label>Training Images *</Label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                      dragOver 
                        ? "border-purple-400 bg-purple-50 dark:bg-purple-900/20" 
                        : "border-gray-300 dark:border-gray-700"
                    }`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedFiles && selectedFiles.length > 0 
                        ? `Selected: ${selectedFiles[0].name} (${formatFileSize(selectedFiles[0].size)})`
                        : "Click to upload or drag and drop your ZIP file containing training images"
                      }
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Minimum 10 images recommended. Include .txt caption files for better results.
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".zip"
                    onChange={(e) => handleFileSelect(e.target.files)}
                    className="hidden"
                  />
                </div>

                {/* Trigger Word */}
                <div className="space-y-2">
                  <Label htmlFor="triggerWord">Trigger Word *</Label>
                  <Input
                    id="triggerWord"
                    value={triggerWord}
                    onChange={(e) => setTriggerWord(e.target.value)}
                    placeholder="Enter trigger word (e.g., TOK, PERSON, OBJECT)"
                    className="font-mono"
                  />
                  <p className="text-sm text-gray-500">
                    A unique word that will trigger your trained model in prompts
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-purple-600 hover:bg-purple-700" 
                  disabled={startTrainingMutation.isPending}
                >
                  {startTrainingMutation.isPending ? "Starting Training..." : "Start Training"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Training History */}
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle>Training History</CardTitle>
              <CardDescription>Your recent training jobs and their status</CardDescription>
            </CardHeader>
            <CardContent>
              {trainingsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
                  ))}
                </div>
              ) : trainings?.data?.length > 0 ? (
                <div className="space-y-4">
                  {trainings.data.map((training: TrainingJob) => (
                    <div key={training.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">Model: {training.modelName}</h3>
                          <p className="text-sm text-gray-500">Trigger: {training.triggerWord}</p>
                        </div>
                        <Badge variant={
                          training.status === 'completed' ? 'default' :
                          training.status === 'failed' ? 'destructive' :
                          training.status === 'processing' ? 'secondary' : 'outline'
                        }>
                          {training.status}
                        </Badge>
                      </div>
                      
                      {training.status === 'processing' && (
                        <Progress value={50} className="w-full" />
                      )}
                      
                      {training.status === 'completed' && training.modelTarUrl && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(training.modelTarUrl, '_blank')}
                            className="gap-2"
                          >
                            <Download className="h-4 w-4" />
                            Get Tar
                          </Button>
                          <div className="flex-1 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded p-2">
                            <p className="text-sm font-medium text-green-800 dark:text-green-200">
                              Replicate Tar ID: {training.modelTarUrl.split('/').pop()}
                            </p>
                          </div>
                        </div>
                      )}
                      
                      <p className="text-xs text-gray-500">
                        Created: {new Date(training.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Camera className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No training jobs yet</p>
                  <p className="text-sm">Start your first training to see it here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}