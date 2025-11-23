import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Camera, Info, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CreateNewModelPage() {
  const [modelName, setModelName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("private");
  const [hardware, setHardware] = useState("gpu-t4");
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!modelName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a model name",
        variant: "destructive",
      });
      return;
    }

    if (!description.trim()) {
      toast({
        title: "Error", 
        description: "Please enter a model description",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    
    try {
      // TODO: Implement model creation API call
      console.log("Creating new model:", {
        modelName,
        description,
        visibility,
        hardware
      });
      
      toast({
        title: "Success",
        description: "Model creation initiated successfully!",
      });
      
      // Reset form
      setModelName("");
      setDescription("");
      setVisibility("private");
      setHardware("gpu-t4");
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create model. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            className="mb-4 text-purple-600 hover:text-purple-700"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Custom Image Model
          </Button>
          
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full mb-4">
              <Camera className="h-8 w-8 text-purple-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Create a New Image Model
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-lg mx-auto">
              Set up a new Replicate model destination under kevinbadi for your custom image generation
            </p>
          </div>
        </div>

        {/* Info Card */}
        <Card className="mb-6 border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium mb-1">Model Creation Process</p>
                <p>This will create a new model destination in the kevinbadi Replicate account. The model will be available for training custom LoRA models and generating images.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-purple-600" />
              Model Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Model Name */}
              <div className="space-y-2">
                <Label htmlFor="modelName">Model Name *</Label>
                <Input
                  id="modelName"
                  placeholder="e.g., my-custom-portraits"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="w-full"
                />
                <p className="text-sm text-gray-500">
                  Will be created as: kevinbadi/{modelName}
                </p>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe what this model will be used for (e.g., 'Professional portrait generation with custom training')"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>

              {/* Visibility */}
              <div className="space-y-2">
                <Label htmlFor="visibility">Visibility</Label>
                <Select value={visibility} onValueChange={setVisibility}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">Private - Only you can use this model</SelectItem>
                    <SelectItem value="public">Public - Anyone can use this model</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Hardware */}
              <div className="space-y-2">
                <Label htmlFor="hardware">Hardware</Label>
                <Select value={hardware} onValueChange={setHardware}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpu-t4">GPU T4 - Standard performance</SelectItem>
                    <SelectItem value="gpu-a40-small">GPU A40 Small - Enhanced performance</SelectItem>
                    <SelectItem value="gpu-a40-large">GPU A40 Large - Maximum performance</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-500">
                  Hardware configuration for training and inference
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                disabled={isCreating}
              >
                {isCreating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Model...
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4 mr-2" />
                    Create New Model
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}