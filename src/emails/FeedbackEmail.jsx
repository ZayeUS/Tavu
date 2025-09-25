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

export const FeedbackEmail = ({ userEmail, userName, feedback }) => (
  <Html>
    <Head />
    <Preview>New MVP Feedback from {userName}</Preview>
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
            <Heading style={h1}>New MVP Feedback</Heading>
        </Section>
        
        <Section style={section}>
          <Text style={text}>
            <strong>User:</strong> {userName} ({userEmail})
          </Text>
          <Text style={text}>
            <strong>Feedback:</strong>
          </Text>
          <div style={feedbackBox}>
            <Text style={feedbackText}>
              {feedback}
            </Text>
          </div>
        </Section>

        <Hr style={hr} />
        <Text style={footer}>
          Tavu AI, Inc. | MVP Feedback System
        </Text>
      </Container>
    </Body>
  </Html>
);

export default FeedbackEmail;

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

const feedbackBox = {
  backgroundColor: "#f8f9fa",
  border: "1px solid #e9ecef",
  borderRadius: "8px",
  padding: "16px",
  margin: "16px 0",
};

const feedbackText = {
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
