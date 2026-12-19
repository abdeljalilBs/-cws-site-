import { useEffect, useRef, useState } from 'react';
import { LuArrowUpRight, LuCalendarDays, LuChevronDown, LuX } from 'react-icons/lu';
import clubPhoto from '../../assets/materiel.png';
import { classes, classesByDay, days, durationMinutes, ranges } from './planningData';
import { calendarEvent, clubDayIndex, formatOccurrence, formatTime, nextClass, nextOccurrence } from './planningCalendar';
import './plannings.css';

const reserveVisit = 'tel:+33677884469';
const classTimes = [...new Set(classes.map((course) => course.time))].sort();
const slotPeriods = classTimes.map((hour) => classes.find((course) => course.time === hour).moment);
const periodGroups = [...new Set(slotPeriods)].map((name) => ({
  name,
  firstRow: slotPeriods.indexOf(name) + 2,
  lastRow: slotPeriods.lastIndexOf(name) + 3,
}));

function FilterGroup({ label, options, value, onChange }) {
  return (
    <fieldset className="planning-filter">
      <legend>{label}</legend>
      <div className="planning-pills">
        {options.map((option, index) => (
          <button
            type="button"
            key={option}
            aria-pressed={index === 0 ? !value : value === option}
            onClick={() => onChange(index === 0 ? '' : option)}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function CourseCard({ course, dimmed, upcoming, onOpen }) {
  return (
    <button
      type="button"
      className="planning-card"
      data-dimmed={dimmed}
      data-upcoming={upcoming}
      aria-haspopup="dialog"
      onClick={(event) => onOpen(course, event.currentTarget)}
    >
      <span className="planning-card-top">
        <time dateTime={course.time}>{formatTime(course.time)}</time>
        {upcoming && <span className="planning-next-label">Prochain</span>}
        <LuArrowUpRight className="planning-card-arrow" size={15} aria-hidden="true" />
      </span>
      <span className="planning-card-name">{course.name}</span>
      <span className="planning-card-range">{course.range}</span>
    </button>
  );
}

function CourseDialog({ detail, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (detail && !dialog.current.open) dialog.current.showModal();
  }, [detail]);

  function downloadCalendar() {
    const { course, start } = detail;
    const file = new Blob([calendarEvent(course, start)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CWS-${course.name.replace(/\s+/g, '-')}.ics`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <dialog
      ref={dialog}
      className="planning-dialog"
      aria-labelledby="planning-course-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {detail && (
        <div className="planning-dialog-content">
          <button className="planning-close" type="button" aria-label="Fermer" onClick={() => dialog.current.close()}>
            <LuX size={19} aria-hidden="true" />
          </button>
          <p className="planning-card-range">{detail.course.range}</p>
          <h2 id="planning-course-title">{detail.course.name}</h2>
          <p className="planning-detail-time">
            <time dateTime={detail.start.toISOString()}>
              {formatOccurrence(detail.start)} à {formatTime(detail.course.time)}
            </time>
            {' · '}{durationMinutes} min
          </p>
          <p className="planning-promise">{ranges[detail.course.range]}</p>
          <div className="planning-dialog-actions">
            <a className="planning-visit" href={reserveVisit}>
              Réserver une visite <LuArrowUpRight size={16} aria-hidden="true" />
            </a>
            <button type="button" onClick={downloadCalendar}>
              <LuCalendarDays size={17} aria-hidden="true" /> Ajouter à mon agenda
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default function PlanningsPage() {
  const [now, setNow] = useState(() => new Date());
  const [range, setRange] = useState('');
  const [time, setTime] = useState('');
  const [desktopDay, setDesktopDay] = useState('');
  const [selectedDay, setSelectedDay] = useState(null);
  const [detail, setDetail] = useState(null);
  const weekGrid = useRef(null);
  const dialogTrigger = useRef(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = window.setInterval(update, 15_000);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const today = clubDayIndex(now);
  const upcoming = nextClass(now);
  const mobileDay = selectedDay ?? (today < days.length ? today : (upcoming?.course.dayIndex ?? 0));
  const matchesFilters = (course) => (!range || course.range === range)
    && (!time || course.time === time);
  const matching = classes.filter(matchesFilters);
  const desktopCount = matching.filter((course) => desktopDay === '' || course.dayIndex === Number(desktopDay)).length;
  const mobileCount = matching.filter((course) => course.dayIndex === mobileDay).length;
  const filterMessage = (count) => count === 0 ? 'Aucun cours ne correspond à ces filtres.' : `${count} cours`;

  function openCourse(course, trigger) {
    dialogTrigger.current = trigger;
    setDetail({ course, start: nextOccurrence(course, new Date()) });
  }

  function closeCourse() {
    setDetail(null);
    dialogTrigger.current?.focus();
  }

  function changeMobileDay(dayIndex) {
    setSelectedDay(dayIndex);
    const grid = weekGrid.current;
    const top = parseFloat(getComputedStyle(grid).scrollMarginTop);
    if (grid.getBoundingClientRect().top < top) grid.scrollIntoView({ block: 'start' });
  }

  return (
    <div className="cws-planning">
      <div className="planning-wrap">
        <header className="planning-hero">
          <div>
            <p className="planning-tag">#TrainBetter</p>
            <h1>Planning <em>des cours collectifs</em></h1>
            <p className="planning-meta"><strong>{classes.length} cours</strong><span>Lundi au samedi</span><span>2027</span></p>
          </div>
          <div className="planning-photo">
            <img src={clubPhoto} alt="" fetchPriority="high" />
            {upcoming && (
              <button type="button" className="planning-next" aria-haspopup="dialog" onClick={(event) => openCourse(upcoming.course, event.currentTarget)}>
                <span className="planning-next-info">
                  <span>Prochain cours · {days[upcoming.course.dayIndex]}</span>
                  <strong><time dateTime={upcoming.start.toISOString()}>{formatTime(upcoming.course.time)}</time> · {upcoming.course.name}</strong>
                </span>
                <LuArrowUpRight size={20} aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        <section aria-label="Planning de la semaine">
          <div className="planning-toolbar">
            <FilterGroup label="Cours" options={['Tous', ...Object.keys(ranges)]} value={range} onChange={setRange} />
            <label className="planning-select-filter">
              <span>Heure</span>
              <span className="planning-select">
                <select value={time} onChange={(event) => setTime(event.target.value)}>
                  <option value="">Toutes les heures</option>
                  {classTimes.map((hour) => <option value={hour} key={hour}>{formatTime(hour)}</option>)}
                </select>
                <LuChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
            <label className="planning-select-filter planning-day-filter">
              <span>Jour</span>
              <span className="planning-select">
                <select value={desktopDay} onChange={(event) => setDesktopDay(event.target.value)}>
                  <option value="">Tous les jours</option>
                  {days.map((day, index) => <option value={index} key={day}>{day}</option>)}
                </select>
                <LuChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
          </div>

          <div className="planning-daybar" role="group" aria-label="Jour du planning">
            {days.map((day, index) => (
              <button
                type="button"
                key={day}
                aria-label={day}
                aria-pressed={index === mobileDay}
                aria-current={index === today ? 'date' : undefined}
                onClick={() => changeMobileDay(index)}
              >
                {day.slice(0, 3)}.
              </button>
            ))}
          </div>

          <p className="planning-count planning-count-desktop" role="status">{filterMessage(desktopCount)}</p>
          <p className="planning-count planning-count-mobile" role="status">{filterMessage(mobileCount)}</p>
          <div className="planning-week" ref={weekGrid} style={{ '--planning-slot-count': classTimes.length }}>
            {periodGroups.map(({ name, firstRow, lastRow }) => (
              <div key={name} className="planning-period" style={{ gridRow: `${firstRow} / ${lastRow}` }}>
                {name}
              </div>
            ))}
            {days.map((day, index) => (
              <section
                key={day}
                className="planning-day"
                data-selected={index === mobileDay}
                data-today={index === today}
                data-outside-day={desktopDay !== '' && Number(desktopDay) !== index}
                aria-labelledby={`planning-day-${index}`}
              >
                <header className="planning-day-heading">
                  <h2 id={`planning-day-${index}`}>{day}</h2>
                  {index === today && <span>Aujourd’hui</span>}
                </header>
                <ul className="planning-cards">
                  {classTimes.map((hour, slotIndex) => {
                    const slotCourses = classesByDay[index].filter((course) => course.time === hour);
                    if (slotCourses.length === 0) return null;

                    const period = slotPeriods[slotIndex];
                    const firstInPeriod = classesByDay[index].find((course) => course.moment === period)?.time === hour;

                    return (
                      <li key={hour} className="planning-slot" style={{ '--planning-slot-row': slotIndex + 1 }}>
                        {firstInPeriod && <p className="planning-slot-period">{period}</p>}
                        {slotCourses.map((course) => (
                          <CourseCard
                            key={course.id}
                            course={course}
                            dimmed={!matchesFilters(course)}
                            upcoming={upcoming?.course === course}
                            onOpen={openCourse}
                          />
                        ))}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </section>
      </div>
      <CourseDialog detail={detail} onClose={closeCourse} />
    </div>
  );
}
