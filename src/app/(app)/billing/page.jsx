import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check } from "lucide-react";

export default function BillingPage() {
  return (
    <div className="space-y-8">
      <header>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Plans</h1>
          <p className="text-muted-foreground mt-1">Manage your subscription and billing details.</p>
      </header>
      <div className="grid gap-8 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <CardDescription>$0 / month</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center">
                <Check className="w-4 h-4 mr-2 text-green-500" />
                Access to core features
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 mr-2 text-green-500" />
                Up to 5 team members
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 mr-2 text-green-500" />
                Basic analytics
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" disabled className="w-full">
              Current Plan
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardDescription>$20 / month</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center">
                <Check className="w-4 h-4 mr-2 text-green-500" />
                All features in Free
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 mr-2 text-green-500" />
                Up to 20 team members
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 mr-2 text-green-500" />
                Advanced collaboration tools
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 mr-2 text-green-500" />
                Priority email support
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button disabled className="w-full">
              Coming Soon
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Enterprise</CardTitle>
            <CardDescription>Custom</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center">
                  <Check className="w-4 h-4 mr-2 text-green-500" />
                  All features in Pro
              </li>
              <li className="flex items-center">
                  <Check className="w-4 h-4 mr-2 text-green-500" />
                  Dedicated account manager
              </li>
              <li className="flex items-center">
                  <Check className="w-4 h-4 mr-2 text-green-500" />
                  Single Sign-On (SSO)
              </li>
              <li className="flex items-center">
                  <Check className="w-4 h-4 mr-2 text-green-500" />
                  Custom integrations
              </li>
              <li className="flex items-center">
                  <Check className="w-4 h-4 mr-2 text-green-500" />
                  24/7 premium support
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button disabled className="w-full">
              Coming Soon
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
