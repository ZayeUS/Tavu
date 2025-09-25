import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Section,
  Text,
  Hr,
} from "@react-email/components";
import * as React from "react";

const brandColor = "#7F22F2";

export const ContactEmail = ({ userEmail, message }) => (
  <Html>
    <Head />
    <Preview>New Contact Form Message from {userEmail}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={{ textAlign: "center", marginBottom: "20px" }}>
            <Img
              src={`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/TavuLogo.png`}
              width="120"
              height="40"
              alt="Tavu AI Logo"
              style={logo}
            />
            <Heading style={h1}>New Contact Form Message</Heading>
        </Section>
        
        <Section style={section}>
          <Text style={text}>
            <strong>From:</strong> {userEmail}
          </Text>
          <Text style={text}>
            <strong>Message:</strong>
          </Text>
          <div style={messageBox}>
            <Text style={messageText}>
              {message}
            </Text>
          </div>
        </Section>

        <Hr style={hr} />
        <Text style={footer}>
          Tavu AI, Inc. | Contact Form System
        </Text>
      </Container>
    </Body>
  </Html>
);

export default ContactEmail;

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0 48px",
  marginBottom: "64px",
  maxWidth: "600px",
};

const logo = {
  margin: "0 auto",
};

const h1 = {
  color: brandColor,
  fontSize: "24px",
  fontWeight: "bold",
  margin: "16px 0",
  padding: "0",
};

const section = {
  padding: "0 48px",
};

const text = {
  color: "#333",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "16px 0",
};

const messageBox = {
  backgroundColor: "#f8f9fa",
  border: "1px solid #e9ecef",
  borderRadius: "8px",
  padding: "16px",
  margin: "16px 0",
};

const messageText = {
  color: "#333",
  fontSize: "16px",
  lineHeight: "24px",
  margin: "0",
  whiteSpace: "pre-wrap",
};

const hr = {
  borderColor: "#e6ebf1",
  margin: "20px 0",
};

const footer = {
  color: "#8898aa",
  fontSize: "12px",
  lineHeight: "16px",
  textAlign: "center",
  margin: "0",
  padding: "0 48px",
};
