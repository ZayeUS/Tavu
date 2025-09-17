import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function InviteMemberDialog({ isOpen, onClose, onSubmit, email, setEmail, error }) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={onSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>Invite a New Member</DialogTitle>
            <DialogDescription>
              Enter the email of the person you want to invite to your organization.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`col-span-3 border-2 focus:ring-primary/20 ${
                  email.trim() === '' && error
                    ? 'border-destructive focus:border-destructive'
                    : 'border-border focus:border-primary'
                }`}
                aria-describedby="email-error"
                aria-invalid={email.trim() === '' && error}
                required
              />
            </div>
            {email.trim() === '' && error && (
              <p id="email-error" className="text-sm text-destructive font-medium col-span-4 text-right" role="alert">
                Please enter an email address
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit">Send Invite</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
