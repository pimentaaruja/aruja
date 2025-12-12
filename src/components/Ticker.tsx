import React from 'react';
import { useTickerStore } from '../store/tickerStore';
import { makeStyles } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    height: '40px',
    backgroundColor: '#000000',
    display: 'flex',
    alignItems: 'center',
    padding: '0 16px',
    borderBottom: '1px solid #333',
    justifyContent: 'space-between',
    fontSize: '13px',
    fontFamily: 'monospace',
  },
  spread: {
    display: 'flex',
    gap: '20px',
  },
  price: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  label: {
    color: '#888',
    marginRight: '8px',
  },
  time: {
    color: '#aaa',
  }
});

export const Ticker: React.FC = () => {
  const styles = useStyles();
  const { bid, ask, serverTime } = useTickerStore();

  return (
    <div className={styles.container}>
      <div className={styles.spread}>
        <div>
          <span className={styles.label}>BID</span>
          <span className={styles.price}>{bid.toFixed(2)}</span>
        </div>
        <div>
          <span className={styles.label}>ASK</span>
          <span className={styles.price}>{ask.toFixed(2)}</span>
        </div>
        <div>
            <span className={styles.label}>SPREAD</span>
            <span style={{color: 'white'}}>{(ask - bid).toFixed(2)}</span>
        </div>
      </div>
      <div className={styles.time}>
        {serverTime}
      </div>
    </div>
  );
};
