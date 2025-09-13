import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Hr,
  Section,
} from "@react-email/components";
import * as React from "react";

const brandColor = "#7F22F2";

export const NewUserAdminNotificationEmail = ({ email, organizationName, uid }) => (
  <Html>
    <Head />
    <Preview>New User Sign-Up</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>New User Sign-Up</Heading>
        <Text style={text}>A new user has just signed up for your application.</Text>
        <Hr style={hr} />
        <Section style={detailsSection}>
            <Text style={detailItem}><strong>Email:</strong> {email}</Text>
            <Text style={detailItem}><strong>Organization:</strong> {organizationName}</Text>
            <Text style={detailItem}><strong>User ID:</strong> {uid}</Text>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>
          This is an automated notification.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default NewUserAdminNotificationEmail;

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
    fontSize: "24px",
    fontWeight: "600",
    margin: "0 0 20px",
};

const text = {
  color: "#5f5f5f",
  fontSize: "16px",
  lineHeight: "24px",
};

const hr = {
    borderColor: "#e6ebf1",
    margin: "20px 0",
};

const detailsSection = {
    padding: "0 20px",
};

const detailItem = {
    ...text,
    margin: "4px 0",
};

const footer = {
    color: "#8898aa",
    fontSize: "12px",
    lineHeight: "16px",
};
