import { 
Dialog,
DialogTrigger,
DialogContent,
DialogHeader,
DialogTitle,
DialogDescription,
DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";


function Modal({
    title,
    description,
    trigger,
    footer,
    open,
    onOpenChange,
    persistent = false,
    className,
    children,
}){
    return(
        <Dialog open={open} onOpenChange={onOpenChange}>
            {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}

        <DialogContent
            onInteractOutside={(e) => {
                if (persistent) e.preventDefault();
            }}
            onEscapeKeyDown={(e) => {
                if (persistent) e.preventDefault();
            }}
        >
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                {description && <DialogDescription>{description}</DialogDescription>}
            </DialogHeader>
            <div>{children}</div>
            {footer && <DialogFooter className="border-t-0 bg-transparent">{footer}</DialogFooter> }
        </DialogContent>
        </Dialog>
    )
}

export default Modal;