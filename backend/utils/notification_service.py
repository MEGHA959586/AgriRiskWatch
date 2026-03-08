"""
Notification Service for AgriRiskWatch
Handles multi-channel notifications (SMS, Email, WhatsApp) with AI-generated personalized messages
"""
import os
import requests
from typing import Dict, Any, Optional
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class NotificationService:
    def __init__(self):
        # Twilio configuration
        self.twilio_account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        self.twilio_auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        self.twilio_phone_number = os.getenv('TWILIO_PHONE_NUMBER')

        # Gemini API configuration
        self.gemini_api_key = os.getenv('GEMINI_API_KEY')
        self.gemini_api_url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent"

        # Email configuration (for fallback)
        self.email_api_key = os.getenv('EMAIL_API_KEY', 'demo-key')

        # Check if Twilio is available
        self.twilio_available = all([
            self.twilio_account_sid,
            self.twilio_auth_token,
            self.twilio_phone_number
        ])

        if not self.twilio_available:
            logger.warning("Twilio credentials not found. SMS/WhatsApp notifications will use email fallback.")

    def generate_personalized_message(self, farmer: Dict[str, Any], risk_profile: Dict[str, Any]) -> str:
        """
        Generate personalized risk alert message using Gemini AI
        """
        try:
            risk_score = risk_profile.get('overall_risk', 0)
            crop = farmer.get('crop', 'crop')
            location = farmer.get('location', 'location')

            prompt = f"""
            Generate a personalized, empathetic risk alert message for a farmer named {farmer.get('name', 'Farmer')}.
            Key details:
            - Crop: {crop}
            - Location: {location}
            - Current risk score: {risk_score}%
            - Risk factors: Weather changes, price fluctuations, market conditions

            The message should be:
            1. Concise (under 160 characters for SMS)
            2. Actionable with specific recommendations
            3. Supportive and encouraging
            4. Professional yet friendly tone
            5. Include next steps for the farmer

            Format as a single SMS message.
            """

            if not self.gemini_api_key:
                # Fallback message if Gemini is not available
                return f"Alert: Your {crop} crop in {location} has {risk_score}% risk. Monitor weather, check prices, contact advisor. AgriRiskWatch."

            headers = {
                'Content-Type': 'application/json',
            }

            data = {
                "contents": [{
                    "parts": [{
                        "text": prompt
                    }]
                }],
                "generationConfig": {
                    "temperature": 0.7,
                    "maxOutputTokens": 200,
                }
            }

            response = requests.post(
                f"{self.gemini_api_url}?key={self.gemini_api_key}",
                headers=headers,
                json=data,
                timeout=10
            )

            if response.status_code == 200:
                result = response.json()
                message = result.get('candidates', [{}])[0].get('content', {}).get('parts', [{}])[0].get('text', '').strip()

                # Ensure message is under 160 characters
                if len(message) > 160:
                    message = message[:157] + "..."

                return message
            else:
                logger.error(f"Gemini API error: {response.status_code} - {response.text}")
                return f"Risk Alert: Your {crop} shows {risk_score}% risk. Monitor conditions closely. AgriRiskWatch."

        except Exception as e:
            logger.error(f"Error generating AI message: {str(e)}")
            return f"Alert: {risk_score}% risk detected for your {crop}. Take preventive measures. AgriRiskWatch."

    def send_sms_alert(self, phone: str, message: str) -> bool:
        """
        Send SMS alert using Twilio
        """
        if not self.twilio_available:
            logger.info(f"Twilio not available. SMS to {phone} would be: {message}")
            return self.send_email_alert(phone, "SMS Alert", message, {"phone": phone})

        try:
            from twilio.rest import Client

            client = Client(self.twilio_account_sid, self.twilio_auth_token)

            message_obj = client.messages.create(
                body=message,
                from_=self.twilio_phone_number,
                to=phone
            )

            logger.info(f"SMS sent successfully to {phone}. SID: {message_obj.sid}")
            return True

        except Exception as e:
            logger.error(f"Error sending SMS to {phone}: {str(e)}")
            return False

    def send_whatsapp_alert(self, phone: str, message: str) -> bool:
        """
        Send WhatsApp alert using Twilio
        """
        if not self.twilio_available:
            logger.info(f"Twilio not available. WhatsApp to {phone} would be: {message}")
            return self.send_email_alert(phone, "WhatsApp Alert", message, {"phone": phone})

        try:
            from twilio.rest import Client

            client = Client(self.twilio_account_sid, self.twilio_auth_token)

            # WhatsApp numbers need to be in international format with whatsapp: prefix
            whatsapp_number = f"whatsapp:{phone}"

            message_obj = client.messages.create(
                body=message,
                from_=f"whatsapp:{self.twilio_phone_number}",
                to=whatsapp_number
            )

            logger.info(f"WhatsApp sent successfully to {phone}. SID: {message_obj.sid}")
            return True

        except Exception as e:
            logger.error(f"Error sending WhatsApp to {phone}: {str(e)}")
            return False

    def send_email_alert(self, email: str, subject: str, message: str, farmer: Dict[str, Any] = None) -> bool:
        """
        Send email alert (fallback method)
        """
        try:
            # For demo purposes, we'll just log the email
            # In production, integrate with SendGrid, Mailgun, etc.
            logger.info(f"Email alert to {email}: {subject} - {message}")

            # Simulate successful email sending
            return True

        except Exception as e:
            logger.error(f"Error sending email to {email}: {str(e)}")
            return False

    def send_notification(self, farmer: Dict[str, Any], risk_profile: Dict[str, Any], channel: str = 'sms') -> bool:
        """
        Send notification to farmer based on risk profile
        """
        try:
            risk_score = risk_profile.get('overall_risk', 0)

            # Only send notifications for high risk (>= 70%)
            if risk_score < 70:
                logger.info(f"Risk score {risk_score}% below threshold. No notification sent.")
                return True

            # Generate personalized message
            message = self.generate_personalized_message(farmer, risk_profile)

            success = False

            if channel == 'sms':
                phone = farmer.get('phone') or farmer.get('email')  # Fallback to email if no phone
                if phone:
                    success = self.send_sms_alert(phone, message)
                else:
                    logger.warning(f"No phone number for farmer {farmer.get('id')}")
                    return False

            elif channel == 'whatsapp':
                phone = farmer.get('phone') or farmer.get('email')
                if phone:
                    success = self.send_whatsapp_alert(phone, message)
                else:
                    logger.warning(f"No phone number for farmer {farmer.get('id')}")
                    return False

            elif channel == 'email':
                email = farmer.get('email')
                if email:
                    success = self.send_email_alert(email, "Risk Alert", message, farmer)
                else:
                    logger.warning(f"No email for farmer {farmer.get('id')}")
                    return False

            else:
                logger.error(f"Unknown notification channel: {channel}")
                return False

            if success:
                logger.info(f"Notification sent successfully to farmer {farmer.get('id')} via {channel}")
            else:
                logger.error(f"Failed to send notification to farmer {farmer.get('id')} via {channel}")

            return success

        except Exception as e:
            logger.error(f"Error sending notification: {str(e)}")
            return False

# Global notification service instance
notification_service = NotificationService()