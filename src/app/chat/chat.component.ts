import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { MarkdownModule } from 'ngx-markdown';
import { ChatService } from '../services/chat.service';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, MarkdownModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('messageInput') private messageInput!: ElementRef;

  messages: Message[] = [
    {
      id: '1',
      text: '¡Hola! Soy el asistente virtual de la UNSA. Puedo ayudarte con información sobre matrículas, convalidaciones, reservas y otros procesos académicos. ¿En qué puedo ayudarte?',
      isUser: false,
      timestamp: new Date()
    }
  ];

  currentMessage: string = '';
  isLoading: boolean = false;
  isSidebarOpen: boolean = true;
  isDarkMode: boolean = false;

  suggestedQuestions: string[] = [
    '¿Cuándo empiezan las matrículas?',
    '¿Cómo realizo una convalidación?',
    '¿Cuáles son los requisitos para el bachillerato?',
    '¿Dónde pago mi carné universitario?'
  ];

  constructor(private chatService: ChatService) {}

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
    } catch(err) {}
  }

  sendMessage(text?: string): void {
    const messageText = text || this.currentMessage;
    
    if (messageText.trim() && !this.isLoading) {
      // Agregar mensaje del usuario
      const userMessage: Message = {
        id: Date.now().toString(),
        text: messageText,
        isUser: true,
        timestamp: new Date()
      };

      this.messages.push(userMessage);
      this.currentMessage = '';
      this.isLoading = true;

      // Llamar al backend Django real
      this.chatService.sendMessage(messageText).subscribe({
        next: (response) => {
          const botMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: response.answer,
            isUser: false,
            timestamp: new Date()
          };
          this.messages.push(botMessage);
          this.isLoading = false;
        },
        error: (error) => {
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: 'Lo siento, ocurrió un error al procesar tu consulta. Por favor, intenta nuevamente.',
            isUser: false,
            timestamp: new Date()
          };
          this.messages.push(errorMessage);
          this.isLoading = false;
          console.error('Error:', error);
        }
      });
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  clearChat(): void {
    this.messages = [this.messages[0]];
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
  }
}
