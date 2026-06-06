import { cn, blockClass } from '@/lib/utils'
import { Badge } from './ui/badge'

interface BlockBadgeProps {
  block?: string | null
  className?: string
}

export function BlockBadge({ block, className }: BlockBadgeProps) {
  if (!block) return null
  return (
    <Badge className={cn(blockClass(block), className)}>
      {block}
    </Badge>
  )
}
