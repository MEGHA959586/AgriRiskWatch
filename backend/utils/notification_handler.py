"""
Notification Handler
Handles email sending and AI-powered notification generation
"""
import os
from datetime import datetime
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


def generate_ai_summary(farmer, risk_profile, notes=''):
    """
    Generate an AI-powered summary of farmer's risk and issues
    
    Args:
        farmer: Farmer object
        risk_profile: Risk profile dictionary
        notes: Additional notes about the intervention
    
    Returns:
        AI-generated summary string
    """
    try:
        # Try to use Gemini API if available
        api_key = os.getenv('GEMINI_API_KEY')
        if api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                prompt = f"""
Analyze the following farmer's agricultural situation and provide a concise risk assessment and recommendations:

Farmer: {farmer.name}
Location: {farmer.location}
Crop: {farmer.crop}
Loan Amount: INR {farmer.loan_amount:,.0f}

Risk Profile (90 days):
- Overall Risk: {risk_profile.get('risk90d', 0)}%
- Weather Risk: {risk_profile.get('weatherRisk', 0)}%
- Price Risk: {risk_profile.get('priceRisk', 0)}%
- Input Cost Risk: {risk_profile.get('inputCostRisk', 0)}%

Additional Notes: {notes if notes else 'No additional notes'}

Please provide:
1. Risk Summary (2-3 sentences identifying main concerns)
2. Key Issues (3-4 bullet points)
3. Recommended Actions (3-4 specific interventions)
4. Next Review Date (suggest timeline)

Format as professional, concise alert suitable for farmer communication.
"""
                
                response = model.generate_content(prompt)
                return response.text
            
            except Exception as e:
                print(f"Gemini API error: {e}")
                return generate_ai_summary_template(farmer, risk_profile, notes)
        else:
            return generate_ai_summary_template(farmer, risk_profile, notes)
    
    except Exception as e:
        print(f"Error generating AI summary: {e}")
        return generate_ai_summary_template(farmer, risk_profile, notes)


def generate_ai_summary_template(farmer, risk_profile, notes=''):
    """
    Generate a template-based summary (fallback when AI unavailable)
    """
    risk_level = risk_profile.get('risk90d', 0)
    weather_risk = risk_profile.get('weatherRisk', 0)
    price_risk = risk_profile.get('priceRisk', 0)
    input_risk = risk_profile.get('inputCostRisk', 0)
    
    # Determine severity
    if risk_level >= 80:
        severity = "CRITICAL"
        severity_color = "🔴"
    elif risk_level >= 60:
        severity = "HIGH"
        severity_color = "🟠"
    else:
        severity = "MODERATE"
        severity_color = "🟡"
    
    summary = f"""
{severity_color} RISK ASSESSMENT FOR {farmer.name.upper()}
{severity} RISK LEVEL: {risk_level}%

FARM DETAILS:
- Crop: {farmer.crop}
- Location: {farmer.location}
- Loan Amount: INR {farmer.loan_amount:,.0f}

RISK BREAKDOWN:
1. Weather Risk: {weather_risk}% - {get_risk_interpretation(weather_risk, 'weather')}
2. Price Risk: {price_risk}% - {get_risk_interpretation(price_risk, 'price')}
3. Input Cost Risk: {input_risk}% - {get_risk_interpretation(input_risk, 'cost')}

KEY CONCERNS:
{get_risk_concerns(farmer.crop, weather_risk, price_risk, input_risk)}

RECOMMENDED ACTIONS:
{get_recommendations(farmer.crop, risk_level, weather_risk, price_risk)}

NEXT STEPS:
- Review status in 15 days
- Monitor market prices daily
- Implement suggested interventions
- Contact support if emergency assistance needed

For assistance, reply to this email or call our hotline.
AgriRiskWatch Team
"""
    
    return summary.strip()


def get_risk_interpretation(risk_level, risk_type):
    """Get interpretation of risk level"""
    if risk_level >= 80:
        interpretation = "Critical - Immediate action needed"
    elif risk_level >= 60:
        interpretation = "High - Close monitoring required"
    elif risk_level >= 40:
        interpretation = "Moderate - Standard precautions advised"
    else:
        interpretation = "Low - Routine management sufficient"
    
    return interpretation


def get_risk_concerns(crop, weather_risk, price_risk, input_risk):
    """Generate specific concerns based on crop and risks"""
    concerns = []
    
    if weather_risk >= 60:
        concerns.append(f"- Weather conditions may adversely impact {crop} yield")
    
    if price_risk >= 60:
        concerns.append(f"- {crop.capitalize()} prices showing volatility in market")
    
    if input_risk >= 60:
        concerns.append("- Input costs trending upward, affecting margins")
    
    if len(concerns) == 0:
        concerns.append("- Current conditions generally favorable")
    
    return '\n'.join(concerns)


def get_recommendations(crop, risk_level, weather_risk, price_risk):
    """Generate specific recommendations"""
    recommendations = []
    
    if weather_risk >= 60:
        recommendations.append("- Implement irrigation management practices")
        recommendations.append("- Prepare drainage or protective measures")
    
    if price_risk >= 60:
        recommendations.append("- Consider forward contracts for crop sale")
        recommendations.append("- Monitor commodity exchange prices")
    
    if risk_level >= 70:
        recommendations.append(f"- Contact local agriculture officer for {crop} specific advice")
        recommendations.append("- Consider crop insurance if available")
    
    if len(recommendations) == 0:
        recommendations.append("- Continue standard agricultural practices")
        recommendations.append("- Monitor weather forecasts regularly")
    
    return '\n'.join(recommendations)


def send_email_notification(farmer_email, farmer_name, subject, message, ai_summary, risk_level='medium'):
    """
    Send email notification to farmer
    
    Args:
        farmer_email: Farmer's email address
        farmer_name: Farmer's name
        subject: Email subject
        message: Email message body
        ai_summary: AI-generated summary
        risk_level: Risk level (high, medium, low)
    
    Returns:
        Boolean indicating success
    """
    try:
        # For now, simulate email sending (production would use SendGrid, AWS SES, etc.)
        # In production, configure SMTP settings
        
        # Check if we have email credentials in environment
        smtp_server = os.getenv('SMTP_SERVER')
        smtp_port = os.getenv('SMTP_PORT', 587)
        smtp_user = os.getenv('SMTP_USER')
        smtp_password = os.getenv('SMTP_PASSWORD')
        sender_email = os.getenv('SENDER_EMAIL', 'notifications@agririskawatch.io')
        
        # If credentials available, send real email
        if smtp_server and smtp_user and smtp_password:
            try:
                # Create email message
                email_message = create_email_message(
                    sender=sender_email,
                    recipient=farmer_email,
                    farmer_name=farmer_name,
                    subject=subject,
                    message=message,
                    ai_summary=ai_summary,
                    risk_level=risk_level
                )
                
                # Send email
                with smtplib.SMTP(smtp_server, int(smtp_port)) as server:
                    server.starttls()
                    server.login(smtp_user, smtp_password)
                    server.send_message(email_message)
                
                print(f"[OK] Email sent to {farmer_email}")
                return True
            
            except smtplib.SMTPException as e:
                print(f"[ERROR] SMTP error sending to {farmer_email}: {e}")
                return False
        else:
            # Simulate email sending in development
            print(f"[DEMO] Email would be sent to {farmer_email}")
            print(f"       Subject: {subject}")
            print(f"       Risk Level: {risk_level}")
            return True
    
    except Exception as e:
        print(f"[ERROR] Email failed: {e}")
        return False


def create_email_message(sender, recipient, farmer_name, subject, message, ai_summary, risk_level):
    """Create formatted email message"""
    
    # Color code based on risk level
    if risk_level.lower() == 'high':
        risk_emoji = "🔴"
        risk_display = "HIGH RISK"
    elif risk_level.lower() == 'medium':
        risk_emoji = "🟠"
        risk_display = "MEDIUM RISK"
    else:
        risk_emoji = "🟢"
        risk_display = "LOW RISK"
    
    # Create HTML email body
    html_body = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
                
                <!-- Header -->
                <div style="background-color: #2c5aa0; color: white; padding: 20px; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">{risk_emoji} {risk_display}</h1>
                    <p style="margin: 5px 0; font-size: 14px;">AgriRiskWatch Notification</p>
                </div>
                
                <!-- Content -->
                <div style="padding: 20px;">
                    <h2>Dear {farmer_name},</h2>
                    
                    <p><strong>Subject:</strong> {subject}</p>
                    
                    <div style="background-color: #f8f9fa; padding: 15px; border-left: 4px solid #2c5aa0; margin: 20px 0; border-radius: 4px;">
                        <h3 style="margin-top: 0;">Alert Message:</h3>
                        <p>{message}</p>
                    </div>
                    
                    <h3>Risk Analysis Summary:</h3>
                    <div style="background-color: #f0f8ff; padding: 15px; border-radius: 4px; white-space: pre-wrap; font-size: 13px;">
{ai_summary}
                    </div>
                    
                    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
                        <p><strong>Important:</strong> This is an automated notification from AgriRiskWatch. Please do not reply to this email.</p>
                        <p>For support, contact us through the AgriRiskWatch platform or visit our website.</p>
                    </div>
                </div>
                
                <!-- Footer -->
                <div style="background-color: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #666;">
                    <p>AgriRiskWatch Agricultural Loan Risk Assessment Platform</p>
                    <p>© 2026. All rights reserved.</p>
                </div>
                
            </div>
        </body>
    </html>
    """
    
    # Create MIME message
    msg = MIMEMultipart('alternative')
    msg['Subject'] = subject
    msg['From'] = sender
    msg['To'] = recipient
    msg['Date'] = datetime.now().strftime('%a, %d %b %Y %H:%M:%S %z')
    
    # Attach text and HTML parts
    text_part = MIMEText(message, 'plain')
    html_part = MIMEText(html_body, 'html')
    
    msg.attach(text_part)
    msg.attach(html_part)
    
    return msg


def send_sms_notification(phone_number, message):
    """
    Send SMS notification (placeholder for future integration)
    Can be integrated with Twilio, AWS SNS, etc.
    """
    try:
        # Placeholder for SMS sending via Twilio or similar service
        print(f"[DEMO] SMS would be sent to {phone_number}: {message}")
        return True
    except Exception as e:
        print(f"[ERROR] SMS failed: {e}")
        return False
