import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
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
  imports: [CommonModule, FormsModule, HttpClientModule],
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

  constructor(private chatService: ChatService) {}

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
    } catch(err) {}
  }

  sendMessage(): void {
    if (this.currentMessage.trim() && !this.isLoading) {
      // Agregar mensaje del usuario
      const userMessage: Message = {
        id: Date.now().toString(),
        text: this.currentMessage,
        isUser: true,
        timestamp: new Date()
      };

      this.messages.push(userMessage);
      const question = this.currentMessage;
      this.currentMessage = '';
      this.isLoading = true;

      // Llamar al backend Django real
      this.chatService.sendMessage(question).subscribe({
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
}
