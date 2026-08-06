import { useRecentActivity } from '../../hooks/useRecentActivity';

const ActivityPanel = () => {

  const {
    data,
    isLoading,
    error
  } = useRecentActivity();

  if (isLoading) {
    return (
      <div className="activity-list">
        <div className="activity-item">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="activity-list">
        <div className="activity-item">
          Failed to load activity.
        </div>
      </div>
    );
  }

  const activities = data?.data ?? [];

  if (activities.length === 0) {
    return (
      <div className="activity-list">
        <div className="activity-item">
          No recent activity.
        </div>
      </div>
    );
  }

  return (
    <div className="activity-list">

      {activities.map(
        (
          activity: any,
          index: number
        ) => (

          <div
  key={index}
  className="activity-item"
>

  <div className="activity-message">
    {activity.message}
  </div>

  <div className="activity-date">
    {
      new Date(
        activity.activity_time
      ).toLocaleDateString(
        'en-GB',
        {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }
      )
    }
  </div>

</div>

        )
      )}

    </div>
  );
};

export default ActivityPanel;