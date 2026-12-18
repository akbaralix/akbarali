import { useQuery } from "@tanstack/react-query";
import { getPosts, getPostBySlug } from "./blogPost.js";

export function usePosts() {
  const { data: posts, isLoading, error, refetch } = useQuery({
    queryKey: ["posts"],
    queryFn: getPosts,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  // refetch avval qaytarilmagani uchun admin panelda ro'yxat yangilanmas edi
  return { posts, isLoading, error, refetch };
}

export function usePostDetail(slug) {
  const { data: post, isLoading, error } = useQuery({
    queryKey: ["post", slug],
    queryFn: () => getPostBySlug(slug),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });

  return { post, isLoading, error };
}
