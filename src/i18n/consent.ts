import type { Locale } from '@/lib/site'

export const consentDict: Record<
  Locale,
  {
    banner: string
    accept: string
    decline: string
    learnMore: string
    label: string
    controlTitle: string
    statusOn: string
    statusOff: string
    statusDnt: string
    statusOffSite: string
    allow: string
    deny: string
  }
> = {
  ar: {
    banner:
      'نستخدم Google Analytics لنعرف كيف يُستخدم الموقع ونحسّنه — دون إعلانات ودون بيانات تعرّف بك. هل تسمح بملفات تعريف الارتباط التحليلية؟',
    accept: 'السماح',
    decline: 'الرفض',
    learnMore: 'التفاصيل',
    label: 'موافقة على الإحصاءات',
    controlTitle: 'اختيارك على هذا الجهاز',
    statusOn: 'الإحصاءات مفعّلة.',
    statusOff: 'الإحصاءات متوقفة.',
    statusDnt: 'متصفحك يطلب عدم التتبّع (Do Not Track)، فلا نحمّل الإحصاءات أصلًا.',
    statusOffSite: 'الإحصاءات غير مفعّلة على هذا الموقع حاليًا.',
    allow: 'السماح بالإحصاءات',
    deny: 'إيقاف الإحصاءات',
  },
  en: {
    banner:
      'We use Google Analytics to understand how the site is used and improve it — no ads, nothing that identifies you. Allow analytics cookies?',
    accept: 'Allow',
    decline: 'Decline',
    learnMore: 'Details',
    label: 'Analytics consent',
    controlTitle: 'Your choice on this device',
    statusOn: 'Analytics is on.',
    statusOff: 'Analytics is off.',
    statusDnt: 'Your browser sends Do Not Track, so analytics never loads.',
    statusOffSite: 'Analytics isn’t active on this site right now.',
    allow: 'Allow analytics',
    deny: 'Turn analytics off',
  },
}
