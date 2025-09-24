import {
  Body,
  Button,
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

export const WelcomeEmail = ({ fullName }) => (
  <Html>
    <Head />
    <Preview>Welcome Aboard!</Preview>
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
            <Heading style={h1}>Welcome to Tavu AI</Heading>
        </Section>
        <Heading style={h2}>Welcome Aboard, {fullName}!</Heading>
        <Text style={text}>
          We're thrilled to have you join our community. You're just one step away from getting started with our platform.
        </Text>
        <Section style={{ textAlign: "center", margin: "32px 0" }}>
          <Button
            style={button}
            href={process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000/dashboard'}
          >
            Go to Your Dashboard
          </Button>
        </Section>
        <Text style={text}>
          If you have any questions or need help getting started, please don't hesitate to reach out to our support team.
        </Text>
        <Hr style={hr} />
        <Text style={footer}>
          Tavu AI, Inc. | 123 Main St, San Francisco, CA 94105
        </Text>
      </Container>
    </Body>
  </Html>
);

export default WelcomeEmail;

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
};

const container = {
  backgroundColor: "#ffffff",
  border: "1px solid #f0f0f0",
  borderRadius: "12px",
  margin: "40px auto",
  padding: "40px",
  width: "480px",
};

const h1 = {
    color: "#1d1c1d",
    fontSize: "32px",
    fontWeight: "700",
    margin: "0",
};

const h2 = {
    color: "#1d1c1d",
    fontSize: "24px",
    fontWeight: "600",
    margin: "0 0 20px",
};

const text = {
  color: "#5f5f5f",
  fontSize: "16px",
  lineHeight: "24px",
};

const button = {
  backgroundColor: brandColor,
  borderRadius: "8px",
  color: "#fff",
  fontSize: "16px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center",
  display: "inline-block",
  padding: "14px 24px",
  width: "auto",
};

const hr = {
    borderColor: "#e6ebf1",
    margin: "20px 0",
};

const footer = {
    color: "#8898aa",
    fontSize: "12px",
    lineHeight: "16px",
};

const logo = {
    margin: "0 auto 16px",
    display: "block",
};
