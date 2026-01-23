import { Injectable } from '@angular/core';
import emailjs from '@emailjs/browser';
import { environment } from '../../../environments/environment';

export interface EmailTemplate {
  to_email: string;
  to_name: string;
  from_name: string;
  message: string;
  subject: string;
  [key: string]: unknown;
}

export interface ReservationEmailData {
  customerName: string;
  customerEmail: string;
  restaurantName: string;
  date: string;
  time: string;
  guests: number;
  reservationId: string;
}

@Injectable({
  providedIn: 'root',
})
export class EmailService {
  private serviceId = environment.emailjs.serviceId;
  private templateId = environment.emailjs.templateId;
  private publicKey = environment.emailjs.publicKey;

  constructor() {
    emailjs.init(this.publicKey);
  }

  async sendReservationConfirmation(data: ReservationEmailData): Promise<void> {
    const message = `
      Bonjour ${data.customerName},

      Votre réservation a été confirmée !

      Détails de la réservation :
      - Restaurant : ${data.restaurantName}
      - Date : ${data.date}
      - Heure : ${data.time}
      - Nombre de personnes : ${data.guests}
      - Numéro de réservation : ${data.reservationId}

      Nous avons hâte de vous accueillir !

      Cordialement,
      L'équipe ${data.restaurantName}
    `;

    const templateParams = {
      title: 'Confirmation de réservation',
      name: data.restaurantName,
      email: 'contact@gwadouman.com', // Adresse de réponse par défaut
      time: new Date().toLocaleString('fr-FR'),
      message: message,
      to_email: data.customerEmail,
      to_name: data.customerName, // Optional but good practice
    };

    try {
      await emailjs.send(this.serviceId, this.templateId, templateParams);
    } catch (error) {
      throw new Error("Impossible d'envoyer l'email de confirmation");
    }
  }

  async sendReservationCancellation(data: ReservationEmailData): Promise<void> {
    const message = `
      Bonjour ${data.customerName},

      Votre réservation a été annulée.

      Détails de la réservation annulée :
      - Restaurant : ${data.restaurantName}
      - Date : ${data.date}
      - Heure : ${data.time}
      - Numéro de réservation : ${data.reservationId}

      Si vous souhaitez faire une nouvelle réservation, n'hésitez pas à visiter notre site.

      Cordialement,
      L'équipe ${data.restaurantName}
    `;

    const templateParams = {
      title: 'Annulation de réservation',
      name: data.restaurantName,
      email: 'contact@gwadouman.com',
      time: new Date().toLocaleString('fr-FR'),
      message: message,
      to_email: data.customerEmail,
      to_name: data.customerName,
    };

    try {
      await emailjs.send(this.serviceId, this.templateId, templateParams);
    } catch (error) {
      throw new Error("Impossible d'envoyer l'email d'annulation");
    }
  }

  async sendCustomEmail(template: EmailTemplate): Promise<void> {
    try {
      await emailjs.send(this.serviceId, this.templateId, template);
    } catch (error) {
      throw new Error("Impossible d'envoyer l'email");
    }
  }
}
