import { useRef, type ReactNode } from 'react';
import { Pressable, Text } from 'react-native';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { radius, spacing, typography } from '@/shared/config';
import { makeStyles } from '@/shared/lib/theme';

const ACTION_WIDTH = 96;

type SwipeToDeleteProps = {
  children: ReactNode;
  onDelete: () => void;
  // Підпис для екранного диктора, наприклад текст нотатки
  label?: string;
};

// Рядок, який можна потягнути вліво. З-під нього виїжджає червона кнопка «Видалити».
export function SwipeToDelete({ children, onDelete, label }: SwipeToDeleteProps) {
  const styles = useStyles();
  const swipeableRef = useRef<SwipeableMethods>(null);

  const handleDelete = () => {
    swipeableRef.current?.close();
    onDelete();
  };

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      friction={2}
      rightThreshold={ACTION_WIDTH / 2}
      overshootRight={false}
      containerStyle={styles.container}
      renderRightActions={(progress) => <DeleteAction progress={progress} onPress={handleDelete} />}
    >
      {/* Свайп диктор не зробить, тому дублюємо видалення як дію доступності */}
      <Animated.View
        accessible
        accessibilityLabel={label}
        accessibilityActions={[{ name: 'delete', label: 'Видалити' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'delete') onDelete();
        }}
      >
        {children}
      </Animated.View>
    </ReanimatedSwipeable>
  );
}

type DeleteActionProps = {
  progress: SharedValue<number>;
  onPress: () => void;
};

function DeleteAction({ progress, onPress }: DeleteActionProps) {
  const styles = useStyles();

  // progress іде від 0 (закрито) до 1 (кнопка виїхала повністю). Кнопка проявляється і трохи збільшується.
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.6, 1], [0, 0.7, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.6, 1], Extrapolation.CLAMP) }],
  }));

  return (
    <Pressable style={styles.action} onPress={onPress} accessibilityRole="button">
      <Animated.View style={animatedStyle}>
        <Text style={styles.actionText}>Видалити</Text>
      </Animated.View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  container: {
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  action: {
    width: ACTION_WIDTH,
    marginLeft: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    ...typography.label,
    color: colors.onPrimary,
  },
}));
