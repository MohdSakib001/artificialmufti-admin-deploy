import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import { AdminUserDetail, AdminUsersListParams, AdminUsersListResult } from "./user.types";

const USERS_BASE_URL = "/admin/users";

export class UserService {
  static listUsers(params: AdminUsersListParams): Promise<ApiResponse<AdminUsersListResult>> {
    return Http.get<AdminUsersListResult>(USERS_BASE_URL, { params });
  }

  static getUserDetail(userId: string): Promise<ApiResponse<AdminUserDetail>> {
    return Http.get<AdminUserDetail>(`${USERS_BASE_URL}/${encodeURIComponent(userId)}`);
  }
}
