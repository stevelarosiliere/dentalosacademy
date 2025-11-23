"use client"

import * as React from "react"
import {
  Meter as AriaMeter,
  MeterProps as AriaMeterProps,
  composeRenderProps,
} from "react-aria-components"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"

interface MeterProps extends AriaMeterProps {
  barClassName?: string
  fillClassName?: string
}

const Meter = ({
  className,
  barClassName,
  fillClassName,
  children,
  ...props
}: MeterProps) => (
  <AriaMeter
    className={composeRenderProps(className, (className) =>
      cn("w-full", className)
    )}
    {...props}
  >
    {composeRenderProps(children, (children, renderProps) => (
      <>
        {children}
        <div
          className={cn(
            "relative h-4 w-full overflow-hidden rounded-full bg-black",
            barClassName
          )}
        >
          <div
            className={cn(
              "h-full flex-1 bg-red-500 transition-all duration-200",
              fillClassName
            )}
            style={{
              transform: `translateX(-${100 - (renderProps.percentage || 0)}%)`,
            }}
          />
        </div>
      </>
    ))}
  </AriaMeter>
)

interface JollyMeterProps extends MeterProps {
  label?: string
  valueLabel?: string
}

function JollyMeter({
  label,
  valueLabel,
  className,
  value,
  ...props
}: JollyMeterProps) {
  return (
    <Meter
      value={value}
      className={composeRenderProps(className, (className) =>
        cn("group flex flex-col gap-2", className)
      )}
      {...props}
    >
      {() => (
        <div className="flex w-full justify-between">
          <Label>{label}</Label>
          {valueLabel && <span className="text-sm font-medium">{valueLabel}</span>}
        </div>
      )}
    </Meter>
  )
}

export { Meter, JollyMeter }
export type { MeterProps, JollyMeterProps }