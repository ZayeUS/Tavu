import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check, Zap, Globe, MessageCircle, Shield } from "lucide-react";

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
            <CardTitle>Free Plan</CardTitle>
            <CardDescription>$0 / month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-3 mb-4">
                <p className="text-sm text-primary font-medium">
                  All features open during our MVP phase
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Thank you for helping us refine the product
                </p>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm text-foreground">What's Included:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <Zap className="w-4 h-4 mr-2 text-yellow-500" />
                    Real-Time Translation (AI-powered, instant)
                  </li>
                  <li className="flex items-center">
                    <Globe className="w-4 h-4 mr-2 text-blue-500" />
                    All 14 Languages Supported
                  </li>
                  <li className="flex items-center">
                    <MessageCircle className="w-4 h-4 mr-2 text-green-500" />
                    Live Chat (one-on-one conversations)
                  </li>
                  <li className="flex items-center">
                    <Shield className="w-4 h-4 mr-2 text-purple-500" />
                    Secure & Private (enterprise-grade security)
                  </li>
                </ul>
              </div>
              
              <div className="space-y-3 pt-3 border-t">
                <h4 className="font-semibold text-sm text-foreground">Plan Limitations:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start">
                    <span className="text-orange-500 mr-2">•</span>
                    <span>50 translated messages per day</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-orange-500 mr-2">•</span>
                    <span>Messages capped at 150 characters</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-orange-500 mr-2">•</span>
                    <span>5 Guest Chat sessions per month</span>
                  </li>
                </ul>
              </div>
            </div>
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
