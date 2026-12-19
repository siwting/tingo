/// 录音、转写、写纪要期间向系统声明「正在干活」：窗口在后台时 macOS 的 App Nap 会把整个进程
/// 降到最低优先级、只给能效核，实时转写就越落越远。
/// 拿着它的时候不降速，放掉就恢复系统默认（平时照样省电）。只能在创建它的线程里放掉。
pub struct StayActive {
    activity:
        objc2::rc::Retained<objc2::runtime::ProtocolObject<dyn objc2::runtime::NSObjectProtocol>>,
}

impl StayActive {
    pub fn start() -> Self {
        use objc2_foundation::{NSActivityOptions, NSProcessInfo, NSString};
        let reason = NSString::from_str("Recording or transcribing a meeting");
        let activity = NSProcessInfo::processInfo().beginActivityWithOptions_reason(
            NSActivityOptions::UserInitiatedAllowingIdleSystemSleep,
            &reason,
        );
        Self { activity }
    }
}

impl Drop for StayActive {
    fn drop(&mut self) {
        unsafe {
            objc2_foundation::NSProcessInfo::processInfo().endActivity(&self.activity);
        }
    }
}

#[test]
fn stay_active_can_be_held_and_released_repeatedly() {
    for _ in 0..3 {
        let a = StayActive::start();
        let b = StayActive::start();
        drop(a);
        drop(b);
    }
}
