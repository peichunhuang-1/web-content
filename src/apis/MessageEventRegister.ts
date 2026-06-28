export class MessageEventRegister {
  private events: ((e: MessageEvent) => void)[] = [];
  private listening = false;
  private listener?: (e: MessageEvent) => void;

  registEvent(func: (e: MessageEvent) => void) {
    this.events.push(func);
  }

  removeEvent(func: (e: MessageEvent) => void) {
    this.events = this.events.filter(f => f !== func);
  }

  onListenEvent() {
    if (this.listening) return;
    this.listening = true;

    this.listener = (e: MessageEvent) => {
      this.events.forEach(call => call(e));
    };
    window.addEventListener('message', this.listener);
  }

  removeListen() {
    if (!this.listening || !this.listener) return;
    window.removeEventListener('message', this.listener);
    this.listening = false;
  }
}