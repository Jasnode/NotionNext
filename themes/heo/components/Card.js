const Card = ({ children, headerSlot, className }) => {
  return <div className={`${className || ''} card border border-gray-200/80 dark:border-gray-700/80 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_10px_24px_-10px_rgba(37,99,235,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_24px_-12px_rgba(0,0,0,0.38)] rounded-3xl lg:p-6 p-4`}>
    <>{headerSlot}</>
    <section>
        {children}
    </section>
  </div>
}
export default Card
