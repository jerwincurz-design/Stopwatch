/* ==========================================================
   RGB Neon Stopwatch — RESET STOPS THE TIMER (as requested)
   Rules:
   - Start can’t be pressed again while running
   - Stop can’t be pressed while stopped
   - Reset can be pressed anytime
   - Reset ALWAYS stops + sets to 00:00.00
   ========================================================== */

   const timeEl   = document.getElementById("time");
   const startBtn = document.getElementById("startBtn");
   const stopBtn  = document.getElementById("stopBtn");
   const resetBtn = document.getElementById("resetBtn");
   
   const statePill = document.getElementById("statePill");
   const stateText = document.getElementById("stateText");
   
   let running = false;
   
   let t0 = 0;     // performance.now() at last start
   let acc = 0;    // accumulated time while stopped (ms)
   let rafId = null;
   
   function format(ms){
     const totalHund = Math.floor(ms / 10);
     const hh = totalHund % 100;
     const totalSec = Math.floor(totalHund / 100);
     const ss = totalSec % 60;
     const mm = Math.floor(totalSec / 60);
   
     return `${String(mm).padStart(2,"0")}:${String(ss).padStart(2,"0")}.${String(hh).padStart(2,"0")}`;
   }
   
   function paint(ms){
     timeEl.textContent = format(ms);
   }
   
   function setState(isRunning){
     running = isRunning;
   
     // lock rules
     startBtn.disabled = running;   // can't start again if started
     stopBtn.disabled  = !running;  // can't stop if already stopped
   
     if (running){
       statePill.classList.remove("state--stopped");
       statePill.classList.add("state--running");
       stateText.textContent = "Running";
     } else {
       statePill.classList.remove("state--running");
       statePill.classList.add("state--stopped");
       stateText.textContent = "Stopped";
     }
   }
   
   function elapsed(){
     return running ? (acc + (performance.now() - t0)) : acc;
   }
   
   function tick(){
     if (!running){
       rafId = null;
       return;
     }
     paint(elapsed());
     rafId = requestAnimationFrame(tick);
   }
   
   function ensureTicking(){
     if (rafId == null){
       rafId = requestAnimationFrame(tick);
     }
   }
   
   function stopLoop(){
     if (rafId != null){
       cancelAnimationFrame(rafId);
       rafId = null;
     }
   }
   
   function start(){
     if (running) return;
   
     setState(true);
     t0 = performance.now();
     ensureTicking();
   }
   
   function stop(){
     if (!running) return;
   
     acc = elapsed();
     setState(false);
     stopLoop();
     paint(acc);
   }
   
   function reset(){
     // Reset ALWAYS stops + zeros.
     // Works whether running or stopped.
   
     // If it was running, capture (optional) then stop.
     // (We don't need the capture, but harmless.)
     acc = 0;
     setState(false);
     stopLoop();
     paint(0);
   }
   
   /* ============== EVENTS ============== */
   startBtn.addEventListener("click", start);
   stopBtn.addEventListener("click", stop);
   resetBtn.addEventListener("click", reset);
   
   /* Keyboard shortcuts */
   document.addEventListener("keydown", (e) => {
     const k = e.key.toLowerCase();
     if (k === "s") start();
     if (k === "t") stop();
     if (k === "r") reset();
   });
   
   /* BOOT */
   setState(false);
   paint(0);