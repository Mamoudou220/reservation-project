import { Injectable } from '@angular/core';
import emailjs from '@emailjs/browser';
import { environment } from '../../../environments/environment';

export interface EmailTemplate {
  to_email: string;
  to_name: string;
  from_name: string;
  message: string;
  subject: string;
  [key: string]: unknown; // Index signature pour compatibilité avec EmailJS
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
  private serviceId = 'your_service_id'; // À configurer dans environment
  private templateId = 'your_template_id'; // À configurer dans environment
  private publicKey = 'your_public_key'; // À configurer dans environment

  constructor() {
    emailjs.init(this.publicKey);
  }

  async sendReservationConfirmation(data: ReservationEmailData): Promise<void> {
    const templateParams = {
      to_email: data.customerEmail,
      to_name: data.customerName,
      from_name: data.restaurantName,
      subject: 'Confirmation de réservation',
      message: `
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
      `,
    };

    try {
      await emailjs.send(this.serviceId, this.templateId, templateParams);
      console.log('Email de confirmation envoyé avec succès');
    } catch (error) {
      console.error("Erreur lors de l'envoi de l'email:", error);
      throw new Error("Impossible d'envoyer l'email de confirmation");
    }
  }

  async sendReservationCancellation(data: ReservationEmailData): Promise<void> {
    const templateParams = {
      to_email: data.customerEmail,
      to_name: data.customerName,
      from_name: data.restaurantName,
      subject: 'Annulation de réservation',
      message: `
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
      `,
    };

    try {
      await emailjs.send(this.serviceId, this.templateId, templateParams);
      console.log("Email d'annulation envoyé avec succès");
    } catch (error) {
      console.error("Erreur lors de l'envoi de l'email:", error);
      throw new Error("Impossible d'envoyer l'email d'annulation");
    }
  }

  async sendCustomEmail(template: EmailTemplate): Promise<void> {
    try {
      await emailjs.send(this.serviceId, this.templateId, template);
      console.log('Email personnalisé envoyé avec succès');
    } catch (error) {
      console.error("Erreur lors de l'envoi de l'email:", error);
      throw new Error("Impossible d'envoyer l'email");
    }
  }
}
