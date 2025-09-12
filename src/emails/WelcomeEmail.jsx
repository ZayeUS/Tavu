import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";
import * as React from "react";

export const WelcomeEmail = ({ fullName }) => (
  <Html>
    <Head />
    <Preview>Welcome to Template!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Welcome to Template, {fullName}!</Heading>
        <Text style={text}>
          Thank you for signing up. We're excited to have you on board.
        </Text>
        <Text style={text}>
          To get started, please visit your dashboard.
        </Text>
        <Button
          style={button}
          href={process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000/dashboard'}
        >
          Go to Dashboard
        </Button>
      </Container>
    </Body>
  </Html>
);

export default WelcomeEmail;

const main = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
};

const container = {
  border: "1px solid #eaeaea",
  borderRadius: "5px",
  margin: "40px auto",
  padding: "20px",
  width: "465px",
};

const h1 = {
  color: "#333",
  fontSize: "24px",
  fontWeight: "bold",
  margin: "30px 0",
  padding: "0",
};

const text = {
  color: "#555",
  fontSize: "14px",
  lineHeight: "24px",
};

const button = {
  backgroundColor: "#000000",
  borderRadius: "5px",
  color: "#fff",
  fontSize: "12px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center",
  display: "inline-block",
  padding: "12px 20px",
  width: "auto",
};
