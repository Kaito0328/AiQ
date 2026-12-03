"use client";
import { logger } from "@/src/shared/utils/logger";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/src/design/primitives/Container";
import { Stack } from "@/src/design/primitives/Stack";
import { Flex } from "@/src/design/primitives/Flex";
import { Button } from "@/src/design/baseComponents/Button";
import { Spinner } from "@/src/design/baseComponents/Spinner";
import { Text } from "@/src/design/baseComponents/Text";
import { UserHeader } from "@/src/features/users/components/UserHeader";
import { UserContentTabs } from "@/src/features/users/components/UserContentTabs";
import { useProfile } from "@/src/features/users/hooks/useProfile";
import { Plus, LayoutGrid, List } from "lucide-react";
import { OfflinePlaceholder } from "@/src/shared/components/Navigation/OfflinePlaceholder";

import { useAuth } from "@/src/shared/auth/useAuth";

import { Collection, CollectionSet } from "@/src/entities/collection";
import { CollectionCreateForm } from "@/src/features/collections/components/CollectionCreateForm";
import { CollectionEditModal } from "@/src/features/collections/components/CollectionEditModal";
import { deleteCollection } from "@/src/features/collections/api";

import { startRankingQuiz } from "@/src/features/quiz/api";

import { CollectionSetForm } from "@/src/features/collectionSets/components/CollectionSetForm";
import { deleteSet } from "@/src/features/collectionSets/api";
import { AddToSetModal } from "@/src/features/collectionSets/components/AddToSetModal";
import {
  useUserCollections,
  useUserCollectionSets,
} from "@/src/features/collections/hooks/useCollections";
import { usePrefetchCollections } from "@/src/shared/hooks/usePrefetchCollections";
import { useToast } from "@/src/shared/contexts/ToastContext";

interface UserProfilePageContentProps {
  userId: string;
}

export function UserProfilePageContent({
  userId,
}: UserProfilePageContentProps) {
  const router = useRouter();
  const { user } = useAuth();

  const {
    profile,
    loading: profileLoading,
    error: profileError,
    isOffline,
    refresh: refreshProfile,
  } = useProfile(userId);
  const {
    collections,
    loading: collectionsLoading,
    refresh: refreshCollections,
  } = useUserCollections(userId);
  const {
    collectionSets,
    loading: setsLoading,
    refresh: refreshSets,
  } = useUserCollectionSets(userId);
  const { showToast } = useToast();

  usePrefetchCollections(
    collections,
    !collectionsLoading && collections.length > 0,
  );

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showCreateSetForm, setShowCreateSetForm] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(
    null,
  );
  const [editingSet, setEditingSet] = useState<CollectionSet | null>(null);

  const [targetCollectionId, setTargetCollectionId] = useState<string | null>(
    null,
  );
  const [isAddToSetModalOpen, setIsAddToSetModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [hiddenCollectionIds, setHiddenCollectionIds] = useState<string[]>([]);

  const isOwnProfile = !!(user && user.id === userId);

  const handleOpenAddToSet = (collectionId: string) => {
    setTargetCollectionId(collectionId);
    setIsAddToSetModalOpen(true);
  };

  const handleStartRanking = async (id: string) => {
    try {
      const resp = await startRankingQuiz(id);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("quizData", JSON.stringify(resp));
      }
      router.push("/quiz");
    } catch (err) {
      logger.error("Failed to start ranking quiz", err);
    }
  };

  const handleDeleteCollection = async (id: string) => {
    try {
      await deleteCollection(id);
      setHiddenCollectionIds((prev) =>
        prev.includes(id) ? prev : [...prev, id],
      );
      showToast({ message: "コレクションを削除しました", variant: "success" });
      await refreshCollections();
    } catch (err) {
      logger.error("Failed to delete collection", err);
      showToast({ message: "削除に失敗しました", variant: "danger" });
    }
  };

  const handleEditCollection = (id: string) => {
    const target = collections.find((c) => c.id === id);
    if (target) {
      setEditingCollection(target);
    }
  };

  const handleDeleteSet = async (id: string) => {
    try {
      await deleteSet(id);
      refreshSets();
    } catch (err) {
      logger.error("Failed to delete set", err);
    }
  };

  const handleEditSet = (id: string) => {
    const target = collectionSets.find((s) => s.id === id);
    if (target) {
      setEditingSet(target);
    }
  };

  if (profileLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isOffline && !profile) {
    return (
      <div className="min-h-screen bg-surface-muted pt-6">
        <Container>
          <OfflinePlaceholder
            title="ユーザー情報はオフラインです"
            message="このユーザーのプロフィールを表示するにはオンラインである必要があります。自分のプロフィールはキャッシュされている場合があります。"
            onRetry={refreshProfile}
          />
        </Container>
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <Container className="py-20 text-center">
        <Text color="danger">
          エラー: {profileError || "ユーザーが見つかりません"}
        </Text>
      </Container>
    );
  }

  return (
    <div className="min-h-screen bg-surface-muted pb-12 transition-all duration-300">
      <Container className="pt-6">
        <Stack gap="xl">
          <UserHeader profile={profile} />

          <UserContentTabs
            userId={userId}
            isSelectionMode={false}
            selectedIds={[]}
            onToggleCollection={() => {}}
            onDeleteCollection={
              isOwnProfile ? handleDeleteCollection : undefined
            }
            onEditCollection={isOwnProfile ? handleEditCollection : undefined}
            onStartRanking={handleStartRanking}
            onAddToSet={handleOpenAddToSet}
            onDeleteSet={isOwnProfile ? handleDeleteSet : undefined}
            onEditSet={isOwnProfile ? handleEditSet : undefined}
            hiddenCollectionIds={hiddenCollectionIds}
            collectionActions={
              <Flex gap="xs" align="center">
                {isOwnProfile && (
                  <Button
                    size="md"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => setShowCreateForm(true)}
                  >
                    <Plus size={18} />
                    新規作成
                  </Button>
                )}
                <Flex gap="xs" className="bg-surface-muted p-1 rounded-lg ml-2">
                  <Button
                    size="sm"
                    variant={viewMode === "grid" ? "solid" : "ghost"}
                    className="p-1.5 h-auto"
                    onClick={() => setViewMode("grid")}
                    title="グリッド表示"
                  >
                    <LayoutGrid size={16} className="opacity-60" />
                  </Button>
                  <Button
                    size="sm"
                    variant={viewMode === "list" ? "solid" : "ghost"}
                    className="p-1.5 h-auto"
                    onClick={() => setViewMode("list")}
                    title="リスト表示"
                  >
                    <List size={16} className="opacity-60" />
                  </Button>
                </Flex>
              </Flex>
            }
            setActions={
              isOwnProfile && (
                <Button
                  size="md"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => setShowCreateSetForm(true)}
                >
                  <Plus size={18} />
                  新規作成
                </Button>
              )
            }
            hideExtras={false}
            displayMode={viewMode}
          />
        </Stack>
      </Container>

      {showCreateForm && (
        <CollectionCreateForm
          onCreated={(c) => {
            setShowCreateForm(false);
            router.push(`/collections/${c.id}`);
          }}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {editingCollection && (
        <CollectionEditModal
          collection={editingCollection}
          onUpdated={() => {
            setEditingCollection(null);
            refreshCollections();
          }}
          onCancel={() => setEditingCollection(null)}
        />
      )}

      {showCreateSetForm && (
        <CollectionSetForm
          onSuccess={(createdSet) => {
            setShowCreateSetForm(false);
            if (createdSet.id.startsWith("local-set-")) {
              refreshSets();
              return;
            }
            refreshSets();
            router.push(`/collection-sets/${createdSet.id}`);
          }}
          onCancel={() => setShowCreateSetForm(false)}
        />
      )}

      {editingSet && (
        <CollectionSetForm
          initialData={editingSet}
          onSuccess={() => {
            setEditingSet(null);
            refreshSets();
          }}
          onCancel={() => setEditingSet(null)}
        />
      )}

      {isAddToSetModalOpen && targetCollectionId && (
        <AddToSetModal
          collectionId={targetCollectionId}
          onClose={() => setIsAddToSetModalOpen(false)}
          onSuccess={() => {
            setTargetCollectionId(null);
            setIsAddToSetModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
