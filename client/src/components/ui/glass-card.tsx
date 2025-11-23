import * as React from "react";
import { ChevronDown } from "lucide-react";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  children?: React.ReactNode;
  onViewMore?: () => void;
  viewMoreText?: string;
  buttons?: Array<{ text: string; onClick: () => void }>;
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, title, description, icon: Icon, children, onViewMore, viewMoreText = "View more", buttons, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`group h-[300px] w-[290px] [perspective:1000px] ${className}`}
        {...props}
      >
        <div className="relative h-full rounded-[50px] bg-gradient-to-br from-zinc-900 to-black shadow-2xl transition-all duration-500 ease-in-out [transform-style:preserve-3d] group-hover:[box-shadow:rgba(0,0,0,0.3)_30px_50px_25px_-40px,rgba(0,0,0,0.1)_0px_25px_30px_0px] group-hover:[transform:rotate3d(1,1,0,30deg)]">
          <div className="absolute inset-2 rounded-[55px] border-b border-l border-white/20 bg-gradient-to-b from-white/30 to-white/10 backdrop-blur-sm [transform-style:preserve-3d] [transform:translate3d(0,0,25px)]"></div>
          
          {/* Content */}
          <div className="absolute inset-0 [transform:translate3d(0,0,26px)] overflow-hidden">
            <div className={`px-7 pt-[60px] h-full overflow-hidden ${buttons ? 'pb-16' : 'pb-12'}`}>
              {title && (
                <span className="block text-lg font-black text-white leading-tight">
                  {title}
                </span>
              )}
              {description && (
                <span className="mt-2 block text-[12px] text-zinc-300 leading-tight">
                  {description}
                </span>
              )}
              {children && (
                <div className="mt-3 overflow-hidden">
                  {children}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Actions */}
          {(onViewMore || buttons) && (
            <div className="absolute bottom-3 left-3 right-3 [transform-style:preserve-3d] [transform:translate3d(0,0,26px)]">
              {buttons ? (
                <div className="flex flex-col gap-1">
                  {buttons.map((button, index) => (
                    <div 
                      key={index}
                      className="flex cursor-pointer items-center justify-end transition-all duration-200 ease-in-out hover:[transform:translate3d(0,0,10px)]"
                      onClick={button.onClick}
                    >
                      <button className="border-none bg-none text-[10px] font-bold text-white">
                        {button.text}
                      </button>
                      <ChevronDown className="h-3 w-3 stroke-white ml-1" strokeWidth={3} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-end">
                  <div 
                    className="flex cursor-pointer items-center justify-end transition-all duration-200 ease-in-out hover:[transform:translate3d(0,0,10px)]"
                    onClick={onViewMore}
                  >
                    <button className="border-none bg-none text-xs font-bold text-white">
                      {viewMoreText}
                    </button>
                    <ChevronDown className="h-4 w-4 stroke-white ml-1" strokeWidth={3} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Decorative circles */}
          <div className="absolute top-0 right-0 [transform-style:preserve-3d]">
            {[
              { size: "120px", pos: "8px", z: "20px", delay: "0s" },
              { size: "90px", pos: "10px", z: "40px", delay: "0.4s" },
              { size: "60px", pos: "17px", z: "60px", delay: "0.8s" },
              { size: "30px", pos: "23px", z: "80px", delay: "1.2s" },
            ].map((circle, index) => (
              <div
                key={index}
                className="absolute aspect-square rounded-full bg-white/10 shadow-[rgba(100,100,111,0.2)_-10px_10px_20px_0px] transition-all duration-500 ease-in-out"
                style={{
                  width: circle.size,
                  top: circle.pos,
                  right: circle.pos,
                  transform: `translate3d(0, 0, ${circle.z})`,
                  transitionDelay: circle.delay,
                }}
              ></div>
            ))}
            
            {/* Icon in center */}
            {Icon && (
              <div
                className="absolute grid aspect-square w-[40px] place-content-center rounded-full bg-white shadow-[rgba(100,100,111,0.2)_-10px_10px_20px_0px] transition-all duration-500 ease-in-out [transform:translate3d(0,0,100px)] [transition-delay:1.6s] group-hover:[transform:translate3d(0,0,120px)]"
                style={{ top: "25px", right: "25px" }}
              >
                <Icon className="w-5 h-5 text-black" />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

GlassCard.displayName = "GlassCard";

export default GlassCard;