import { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Copy, RefreshCw, MessageSquare, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  content: string;
  sender: 'client' | 'user' | 'ai-suggestion';
  timestamp: Date;
  status?: 'sent' | 'delivered' | 'read';
}

interface CommunicationPanelProps {
  clientId: string;
  clientName: string;
}

const STORAGE_KEY = 'lexflow_messages';

export function CommunicationPanel({ clientId, clientName }: CommunicationPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages();
    generateAiSuggestions();
  }, [clientId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = () => {
    const allMessages = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const clientMessages = allMessages[clientId] || [
      {
        id: '1',
        content: 'Hi, I received a GST notice today. Can you please check and advise?',
        sender: 'client',
        timestamp: new Date(Date.now() - 3600000),
        status: 'read'
      },
      {
        id: '2',
        content: 'Sure, please share the notice PDF and I will review it.',
        sender: 'user',
        timestamp: new Date(Date.now() - 3000000),
        status: 'delivered'
      },
      {
        id: '3',
        content: 'I have uploaded it to the portal. The notice is about ITC mismatch for Q2.',
        sender: 'client',
        timestamp: new Date(Date.now() - 2400000),
        status: 'read'
      }
    ];
    setMessages(clientMessages);
  };

  const saveMessages = (updatedMessages: Message[]) => {
    const allMessages = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    allMessages[clientId] = updatedMessages;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allMessages));
  };

  const generateAiSuggestions = async () => {
    setLoadingSuggestions(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setAiSuggestions([
      "I have reviewed the notice. The ITC mismatch is due to delayed filing by your supplier. I recommend filing a reply with supporting documents.",
      "Thank you for sharing. I will prepare a detailed response within 2 working days. Please share your purchase register for Q2.",
      "Based on my review, this appears to be a routine reconciliation query. No penalty is expected if we respond within the deadline."
    ]);
    setLoadingSuggestions(false);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      content: newMessage,
      sender: 'user',
      timestamp: new Date(),
      status: 'sent'
    };

    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    saveMessages(updatedMessages);
    setNewMessage("");
    toast.success("Message sent");

    // Simulate delivery status update
    setTimeout(() => {
      setMessages(prev => prev.map(m => 
        m.id === message.id ? { ...m, status: 'delivered' } : m
      ));
    }, 1000);
  };

  const handleUseSuggestion = (suggestion: string) => {
    setNewMessage(suggestion);
    toast.success("Suggestion copied to input");
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="space-y-4">
      {/* Messages Area */}
      <Card className="h-[350px] flex flex-col">
        <CardHeader className="pb-2 flex-shrink-0">
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-accent" />
            Chat with {clientName}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.sender === 'user' ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-lg p-3",
                      message.sender === 'user' 
                        ? "bg-accent text-accent-foreground" 
                        : "bg-muted"
                    )}
                  >
                    <div className="flex items-start gap-2">
                      {message.sender === 'client' && (
                        <User className="h-4 w-4 flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm">{message.content}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs opacity-70">
                            {formatTime(message.timestamp)}
                          </span>
                          {message.sender === 'user' && message.status && (
                            <span className="text-xs opacity-70">
                              {message.status === 'sent' && '✓'}
                              {message.status === 'delivered' && '✓✓'}
                              {message.status === 'read' && '✓✓'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Message Input */}
      <div className="flex gap-2">
        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          className="flex-1"
        />
        <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>

      {/* AI Suggestions */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Bot className="h-4 w-4 text-accent" />
              AI-Suggested Replies
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={generateAiSuggestions}
              disabled={loadingSuggestions}
            >
              {loadingSuggestions ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {loadingSuggestions ? (
            <div className="text-center py-4 text-muted-foreground text-sm">
              Generating suggestions...
            </div>
          ) : (
            aiSuggestions.map((suggestion, idx) => (
              <div
                key={idx}
                className="p-3 bg-muted/50 rounded-lg border border-border/50 hover:border-accent/50 transition-colors"
              >
                <p className="text-sm mb-2">{suggestion}</p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => handleUseSuggestion(suggestion)}
                  >
                    Use This
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => handleCopyToClipboard(suggestion)}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        ⚠️ AI suggestions are for assistance only. Review before sending.
      </p>
    </div>
  );
}
