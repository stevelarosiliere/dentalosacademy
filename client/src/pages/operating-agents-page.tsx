import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, Mail, Calendar, Video, CreditCard, Heart, ListTodo, Users, Newspaper, BarChart3, MessageSquare, TrendingUp, Globe, DollarSign, Database, Mic, MicOff, Square } from "lucide-react";
import { AIVoiceInput } from "@/components/ui/ai-voice-input";
import { SiLinkedin, SiInstagram, SiFacebook, SiSlack, SiDiscord } from "react-icons/si";
import { useEffect, useRef, useState } from "react";
import { createChat } from '@n8n/chat';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];

function ChartRenderer({ config }: { config: ChartConfig }) {
  const { type, title, data, xAxis, dataKey } = config;

  const renderChart = () => {
    switch (type) {
      case 'LineChart':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxis || 'name'} />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey={dataKey || 'value'} stroke="#3b82f6" strokeWidth={2} />
          </LineChart>
        );
      case 'BarChart':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxis || 'name'} />
            <YAxis />
            <Tooltip />
            <Bar dataKey={dataKey || 'value'} fill="#3b82f6" />
          </BarChart>
        );
      case 'PieChart':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={80}
              dataKey={dataKey || 'value'}
            >
              {data.map((_: any, index: number) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        );
      case 'AreaChart':
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxis || 'name'} />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey={dataKey || 'value'} stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
          </AreaChart>
        );
      default:
        return null;
    }
  };

  return (
    <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">{title}</h4>
      <ResponsiveContainer width="100%" height={300}>
        {renderChart() || <div className="text-center text-gray-500 dark:text-gray-400">Chart unavailable</div>}
      </ResponsiveContainer>
    </div>
  );
}

interface ChatWidgetProps {
  title: string;
  agentType: "operating" | "management";
  showTools?: boolean;
}

interface ChartConfig {
  type: 'LineChart' | 'BarChart' | 'PieChart' | 'AreaChart';
  title: string;
  data: Array<any>;
  xAxis?: string;
  yAxis?: string;
  dataKey?: string;
}

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'agent';
  chartConfig?: ChartConfig;
}

function ChatWidget({ title, agentType, showTools }: ChatWidgetProps) {
  const [messages, setMessages] = useState<Array<Message>>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Function to format response with ChatGPT-4o
  const formatResponseWithGPT = async (rawResponse: string, userMessage?: string): Promise<string> => {
    try {
      const response = await fetch('/api/format-agent-response', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rawResponse: rawResponse,
          agentType: agentType,
          userMessage: userMessage || ''
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.formattedResponse || rawResponse;
      } else {
        console.warn('Failed to format response with GPT, using original');
        return rawResponse;
      }
    } catch (error) {
      console.warn('Error formatting response with GPT:', error);
      return rawResponse;
    }
  };

  // Function to simulate streaming text effect
  const streamText = (text: string, messageId: string) => {
    setStreamingMessageId(messageId);
    const words = text.split(' ');
    let currentText = '';
    
    // Add empty message first
    const emptyMessage = {
      id: messageId,
      content: '',
      sender: 'agent' as const
    };
    setMessages(prev => [...prev, emptyMessage]);
    
    // Stream words one by one
    words.forEach((word, index) => {
      setTimeout(() => {
        currentText += (index === 0 ? '' : ' ') + word;
        setMessages(prev => 
          prev.map(msg => 
            msg.id === messageId 
              ? { ...msg, content: currentText + (index < words.length - 1 ? '|' : '') }
              : msg
          )
        );
        
        if (index === words.length - 1) {
          setStreamingMessageId(null);
          // Scroll to bottom when streaming completes
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      }, index * 100); // 100ms delay between words
    });
  };
  
  const loadingSteps = agentType === "management" ? [
    "thinking...",
    "grabbing tables...", 
    "analyzing tables...",
    "reporting back to agent..."
  ] : [
    "thinking...",
    "grabbing tools...", 
    "using tools...",
    "reporting back to agent..."
  ];

  // Animate loading steps
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingSteps.length);
      }, 5000); // Change step every 5 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLoading]);

  // Initialize with welcome message for operating agent
  useEffect(() => {
    if (agentType === "operating") {
      setMessages([
        {
          id: "1",
          content: "Hello! I'm your Chief Operating Agent. I can help you streamline operations, optimize workflows, and automate processes. What would you like to work on?",
          sender: "agent"
        }
      ]);
    }
  }, [agentType]);

  // Function to send message to n8n workflow
  const sendToN8n = async (message: string) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 600000); // 10 minute timeout

      const n8nResponse = await fetch('https://kevbadi.app.n8n.cloud/webhook/4669323a-31b3-4447-aeac-71e6736d4ca8/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatInput: message,
          sessionId: 'user-001',
          metadata: {
            userId: 'user-001',
            agentType: 'chief-operating-agent',
          }
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!n8nResponse.ok) {
        throw new Error(`HTTP ${n8nResponse.status}: ${n8nResponse.statusText}`);
      }

      const n8nData = await n8nResponse.json();
      const rawResponse = n8nData.output || n8nData.response || n8nData.message || "I understand. Let me help you with that.";

      return rawResponse;
    } catch (error) {
      console.error('Error in n8n communication:', error);
      
      if (error.name === 'AbortError') {
        return "The request is taking longer than expected. The workflow may still be processing your request.";
      } else if (error.message.includes('Failed to fetch')) {
        return "Unable to connect to the workflow service. Please check your connection and try again.";
      }
      
      return "I'm having trouble processing your request right now. Please try again in a moment.";
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    // Store the user message before clearing the input
    const currentUserMessage = inputValue;

    const userMessage = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user' as const
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setLoadingStep(0); // Reset animation to start
    
    // Scroll to bottom after adding user message
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    // For operating agent, send to n8n
    if (agentType === "operating") {
      const rawResponse = await sendToN8n(currentUserMessage);
      const formattedResponse = await formatResponseWithGPT(rawResponse, currentUserMessage);
      const messageId = (Date.now() + 1).toString();
      
      // Use streaming effect for the formatted response
      streamText(formattedResponse, messageId);
    } else {
      // For management agent, call the n8n webhook with timeout
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 600000); // 10 minute timeout

        const response = await fetch('https://kevbadi.app.n8n.cloud/webhook/beee9b58-a83d-4951-9436-48aa1de38ca4/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'sendMessage',
            sessionId: `user-session-${Date.now()}`,
            chatInput: currentUserMessage
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          console.log('CMA n8n response:', data);
          const rawResponse = data.output || data.text || data.message || "I've processed your request. How else can I assist you?";
          const formattedResponse = await formatResponseWithGPT(rawResponse, currentUserMessage);
          const messageId = (Date.now() + 1).toString();
          
          // Use streaming effect for the formatted response
          streamText(formattedResponse, messageId);
        } else {
          console.error('CMA n8n response not ok:', response.status, response.statusText);
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (error) {
        console.error('Error calling n8n webhook:', error);
        let errorText = "I'm having trouble processing your request right now.";
        
        if (error.name === 'AbortError') {
          errorText = "The request is taking longer than expected. The workflow may still be processing your request.";
        } else if (error.message.includes('Failed to fetch')) {
          errorText = "Unable to connect to the workflow service. Please check your connection and try again.";
        }
        
        const messageId = (Date.now() + 1).toString();
        streamText(errorText, messageId);
      }
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Initialize Speech Recognition
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onstart = () => {
        setIsRecording(true);
        setCurrentTranscript('');
        setInputValue('');
      };

      recognitionInstance.onresult = (event: any) => {
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            setInputValue(transcript); // Show interim results
          }
        }
        
        if (finalTranscript) {
          setCurrentTranscript(prev => prev + finalTranscript);
          setInputValue(currentTranscript + finalTranscript);
        }
      };
      
      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
      
      recognitionInstance.onend = () => {
        setIsRecording(false);
      };
      
      setRecognition(recognitionInstance);
    }
  }, [currentTranscript]);

  // Check microphone permissions first
  const checkMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // Stop immediately after checking
      return true;
    } catch (error) {
      console.error('Microphone permission error:', error);
      // Handle permission errors silently in the UI rather than alerts
      if (error.name === 'NotAllowedError') {
        console.warn('User denied microphone access');
      }
      return false;
    }
  };

  // Simple voice recording
  const handleVoiceClick = async () => {
    if (!recognition) return;

    if (isRecording) {
      // Stop recording and send message
      recognition.stop();
      const transcript = inputValue.trim();
      if (transcript) {
        await sendVoiceMessage(transcript);
      }
    } else {
      // Start recording
      const hasPermission = await checkMicrophonePermission();
      if (hasPermission) {
        recognition.start();
      }
    }
  };

  // Send voice message immediately
  const sendVoiceMessage = async (transcript: string) => {
    const userMessage = {
      id: Date.now().toString(),
      content: `🎤 ${transcript}`,
      sender: 'user' as const
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setCurrentTranscript('');
    setIsLoading(true);
    setLoadingStep(0);
    
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    // Send to appropriate agent
    try {
      if (agentType === "operating") {
        const rawResponse = await sendToN8n(transcript);
        const formattedResponse = await formatResponseWithGPT(rawResponse, transcript);
        const messageId = (Date.now() + 1).toString();
        streamText(formattedResponse, messageId);
      } else {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 300000);

        const response = await fetch('https://kevbadi.app.n8n.cloud/webhook/beee9b58-a83d-4951-9436-48aa1de38ca4/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'sendMessage',
            sessionId: `user-session-${Date.now()}`,
            chatInput: transcript
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          const rawResponse = data.output || data.text || data.message || "I've processed your request.";
          const formattedResponse = await formatResponseWithGPT(rawResponse, transcript);
          const messageId = (Date.now() + 1).toString();
          streamText(formattedResponse, messageId);
        } else {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      }
    } catch (error) {
      console.error('Error sending voice message:', error);
      const messageId = (Date.now() + 1).toString();
      streamText("I'm having trouble processing your request right now.", messageId);
    }
    
    setIsLoading(false);
  };

  const speakResponse = async (text: string) => {
    try {
      if (!voiceMode) return;

      setIsPlaying(true);
      
      const response = await fetch('/api/text-to-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate speech');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.onended = () => {
          setIsPlaying(false);
          URL.revokeObjectURL(audioUrl);
        };
        await audioRef.current.play();
      }
    } catch (error) {
      console.error('TTS failed:', error);
      setIsPlaying(false);
    }
  };

  const transcribeAndSend = async (audioBlob: Blob) => {
    try {
      console.log('Transcribing audio blob:', audioBlob.size, audioBlob.type);
      
      if (audioBlob.size === 0) {
        console.error('Empty audio blob');
        alert('No audio recorded. Please try again.');
        return;
      }
      
      const formData = new FormData();
      formData.append('audio', audioBlob, 'voice-message.webm');
      
      console.log('Sending audio for transcription...');
      const response = await fetch('/api/transcribe-audio', {
        method: 'POST',
        body: formData
      });
      
      console.log('Transcription response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        const transcription = data.text;
        console.log('Transcription result:', transcription);
        
        if (!transcription || transcription.trim() === '') {
          console.error('Empty transcription');
          alert('Could not understand the audio. Please try speaking more clearly.');
          return;
        }
        
        // Set the transcribed text and send it
        setInputValue(transcription);
        
        // Enable voice mode when user uses voice input
        setVoiceMode(true);
        
        // Add user message with transcription
        const userMessage = {
          id: Date.now().toString(),
          content: `🎤 ${transcription}`,
          sender: 'user' as const
        };
        
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);
        setLoadingStep(0);
        
        // Scroll to bottom after adding user message
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);

        // Process the transcribed message
        if (agentType === "operating") {
          const rawResponse = await sendToN8n(transcription);
          const formattedResponse = await formatResponseWithGPT(rawResponse, transcription);
          const messageId = (Date.now() + 1).toString();
          streamText(formattedResponse, messageId);
          
          // Speak the response if in voice mode
          if (voiceMode) {
            await speakResponse(formattedResponse);
          }
        } else {
          // Management agent processing
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 600000); // 10 minute timeout

            const agentResponse = await fetch('https://kevbadi.app.n8n.cloud/webhook/beee9b58-a83d-4951-9436-48aa1de38ca4/chat', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                action: 'sendMessage',
                sessionId: `user-session-${Date.now()}`,
                chatInput: transcription
              }),
              signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (agentResponse.ok) {
              const data = await agentResponse.json();
              const rawResponse = data.output || data.text || data.message || "I've processed your voice message. How else can I assist you?";
              const formattedResponse = await formatResponseWithGPT(rawResponse, transcription);
              const messageId = (Date.now() + 1).toString();
              
              streamText(formattedResponse, messageId);
              
              // Speak the response if in voice mode
              if (voiceMode) {
                await speakResponse(formattedResponse);
              }
            } else {
              throw new Error(`HTTP error! status: ${agentResponse.status}`);
            }
          } catch (error) {
            console.error('Error calling CMA n8n webhook:', error);
            const errorMessage = {
              id: (Date.now() + 1).toString(),
              content: "I'm having trouble processing your voice message right now. Please try again in a moment.",
              sender: 'agent' as const
            };
            setMessages(prev => [...prev, errorMessage]);
          }
        }
        
        setIsLoading(false);
      } else {
        console.error('Transcription failed');
        const errorMessage = {
          id: Date.now().toString(),
          content: "Sorry, I couldn't understand your voice message. Please try again.",
          sender: 'agent' as const
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Error transcribing audio:', error);
      const errorMessage = {
        id: Date.now().toString(),
        content: "There was an error processing your voice message. Please try again.",
        sender: 'agent' as const
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  // Initialize with welcome message for management agent
  useEffect(() => {
    if (agentType === "management" && messages.length === 0) {
      setMessages([
        {
          id: "1",
          content: "Hi! I'm your Chief Management Agent. I specialize in strategic planning, team coordination, and business management. How can I assist you today?",
          sender: "agent"
        }
      ]);
    }
  }, [agentType, messages.length]);

  // For operating agent, return custom interface that matches management agent
  return (
    <div className="relative flex flex-col h-[600px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
          <p className="text-xs text-green-600">Online</p>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div key={message.id} className="flex gap-3 w-full">
              <div className={`w-6 h-6 rounded-full ${message.sender === 'agent' ? 'bg-blue-600' : 'bg-gray-600'} flex items-center justify-center flex-shrink-0 mt-1`}>
                <Bot className="w-3 h-3 text-white" />
              </div>
              <div className="flex-1 min-w-0 max-w-full">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 w-full overflow-hidden">
                  <div className="text-sm text-gray-900 dark:text-gray-100 whitespace-pre-wrap break-words word-break leading-relaxed prose prose-sm max-w-none dark:prose-invert">
                    <div dangerouslySetInnerHTML={{
                      __html: message.content
                        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
                        .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
                        .replace(/### (.*?)(\n|$)/g, '<h3 class="text-base font-semibold mt-4 mb-2 text-gray-900 dark:text-white">$1</h3>')
                        .replace(/## (.*?)(\n|$)/g, '<h2 class="text-lg font-semibold mt-4 mb-2 text-gray-900 dark:text-white">$1</h2>')
                        .replace(/# (.*?)(\n|$)/g, '<h1 class="text-xl font-bold mt-4 mb-2 text-gray-900 dark:text-white">$1</h1>')
                        .replace(/^- (.*?)$/gm, '<li class="mb-1">• $1</li>')
                        .replace(/((?:<li[^>]*>.*?<\/li>\s*)+)/g, '<ul class="list-none pl-0 mb-3 space-y-1">$1</ul>')
                        .replace(/\n\n/g, '<div class="mb-4"></div>')
                        .replace(/\n/g, '<br>')
                    }} />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3 w-full">
              <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-3 h-3 text-white" />
              </div>
              <div className="flex-1 min-w-0 max-w-full">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 w-full overflow-hidden">
                  <div className="text-sm text-gray-900 dark:text-gray-100 animate-pulse whitespace-pre-wrap break-words word-break leading-relaxed">
                    {loadingSteps[loadingStep]}
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          <Input
            placeholder={isRecording ? "🎤 Recording..." : "Message..."}
            className="flex-1 border-gray-300 dark:border-gray-600"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading || isRecording}
          />
          <Button 
            size="sm" 
            variant={isRecording ? "default" : "outline"}
            className={`px-3 transition-all duration-200 ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse border-red-500' : ''}`}
            onClick={() => {
              handleVoiceClick();
            }} 
            disabled={isLoading}
            title={isRecording ? "🔴 Recording... Click to stop" : "🎤 Click to start voice input"}
          >
            {isRecording ? (
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <Mic className="w-4 h-4" />
              </div>
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </Button>
          <Button size="sm" className="px-3" onClick={() => handleSendMessage()} disabled={isLoading || isRecording || !inputValue.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
        {isRecording && (
          <div className="absolute left-0 right-0 -top-16 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border-2 border-red-200 dark:border-red-700 rounded-lg z-50 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="font-medium text-red-700 dark:text-red-300">
                    🎤 RECORDING
                  </span>
                </div>
                {isRecording && (
                  <div className="flex gap-1">
                    <div className="w-1 h-4 bg-red-400 rounded animate-pulse" style={{animationDelay: '0ms'}}></div>
                    <div className="w-1 h-6 bg-red-500 rounded animate-pulse" style={{animationDelay: '150ms'}}></div>
                    <div className="w-1 h-5 bg-red-400 rounded animate-pulse" style={{animationDelay: '300ms'}}></div>
                    <div className="w-1 h-7 bg-red-600 rounded animate-pulse" style={{animationDelay: '450ms'}}></div>
                  </div>
                )}
                {voiceMode && (
                  <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-full">
                    Voice Mode Active
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-600 dark:text-red-400">
                  Click microphone again to send
                </span>
                {voiceMode && (
                  <Button 
                    size="sm" 
                    variant="ghost"
                    className="h-6 px-2 text-xs"
                    onClick={() => {
                      setVoiceMode(false);
                      if (isPlaying && audioRef.current) {
                        audioRef.current.pause();
                        setIsPlaying(false);
                      }
                    }}
                    title="Disable voice mode"
                  >
                    Text Only
                  </Button>
                )}
                <Button 
                  size="sm" 
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={() => {
                    if (isRecording && recognition) {
                      recognition.stop();
                    }
                  }}
                >
                  ×
                </Button>
              </div>
            </div>

            {isPlaying && (
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                Agent is speaking...
              </div>
            )}
          </div>
        )}
        <audio ref={audioRef} className="hidden" />
      </div>
    </div>
  );
}

export default function OperatingAgentsPage() {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Operating Agents</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Chat with your AI operating agents to optimize and manage your creator business
        </p>
      </div>

      {/* Chat Widgets */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Chief Operating Agent */}
        <div className="space-y-3">
          <ChatWidget
            title="Chief Operating Agent"
            agentType="operating"
            showTools={true}
          />
          
          {/* Tool Icons */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Available Tools</h4>
            <div className="grid grid-cols-5 gap-2">
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Gmail</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Calendar</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <Video className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Zoom</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Stripe</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                  <Heart className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Health</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                  <ListTodo className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">To Do</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Contacts</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                  <Newspaper className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">News</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900 rounded-lg flex items-center justify-center">
                  <SiSlack className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Slack</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-900 rounded-lg flex items-center justify-center">
                  <SiDiscord className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Discord</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chief Management Agent */}
        <div className="space-y-3">
          <ChatWidget
            title="Chief Management Agent"
            agentType="management"
            showTools={true}
          />
          
          {/* Management Agent Tools */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Database & Analytics Access</h4>
            <div className="grid grid-cols-4 gap-2">
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <SiLinkedin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">LinkedIn</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-pink-100 dark:bg-pink-900 rounded-lg flex items-center justify-center">
                  <SiInstagram className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Instagram</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                  <SiFacebook className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Facebook</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Analytics</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Post Data</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-cyan-100 dark:bg-cyan-900 rounded-lg flex items-center justify-center">
                  <Globe className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Traffic</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Sales</span>
              </div>
              
              <div className="flex flex-col items-center space-y-1">
                <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900 rounded-lg flex items-center justify-center">
                  <Database className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">RAG</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}