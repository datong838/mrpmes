
void FUN_008487fc(int param_1)

{
  undefined1 **ppuVar1;
  int iVar2;
  int iVar3;
  undefined1 *puVar4;
  int iVar5;
  int iVar6;
  undefined4 unaff_ESI;
  undefined1 **unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar7;
  undefined4 local_40;
  undefined4 *local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 *local_30;
  undefined1 **local_2c;
  undefined4 local_28;
  undefined1 *local_24;
  undefined1 *local_20;
  int iVar8;
  int local_10;
  int local_c;
  int local_8;
  
  local_20 = &stack0xfffffffc;
  iVar5 = 7;
  do {
    local_8 = 0;
    iVar5 = iVar5 + -1;
  } while (iVar5 != 0);
  local_24 = &LAB_00848a3b;
  local_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_28;
  local_2c = &local_24;
  local_30 = (undefined4 *)0x84883b;
  FUN_0051c9b8(*(int *)(param_1 + 0x348),5,*(undefined4 *)(*(int *)(param_1 + 0x348) + 0x22c));
  local_2c = (undefined1 **)0x848846;
  FUN_004095b4(local_24,&stack0xffffffe8);
  local_2c = (undefined1 **)0x84884e;
  iVar5 = FUN_00404b4c(unaff_ESI);
  if (iVar5 != 0) {
    local_10 = 0;
    iVar8 = 0;
    local_2c = (undefined1 **)0x848868;
    iVar5 = FUN_00404b4c(unaff_ESI);
    uVar7 = iVar5 == 0;
    if (0 < iVar5) {
      iVar6 = 1;
      do {
        local_2c = (undefined1 **)&local_28;
        local_30 = (undefined4 *)0x848886;
        FUN_004095b4(unaff_ESI,&local_2c);
        local_30 = (undefined4 *)0x848895;
        FUN_00404da4(local_2c,iVar6,1);
        local_2c = (undefined1 **)0x8488a2;
        FUN_00404c90(local_28,&LAB_00848a54);
        if ((bool)uVar7) {
LAB_008488b4:
          local_8 = local_8 + 1;
          iVar3 = iVar8;
          iVar2 = iVar6;
          if ((local_10 != 0) && (iVar3 = iVar6, iVar2 = local_10, iVar8 != 0)) {
            iVar2 = iVar8;
          }
          local_10 = iVar2;
          iVar8 = iVar3;
          if (iVar8 != 0) {
            local_2c = (undefined1 **)0x8488e3;
            iVar3 = FUN_00404b4c(unaff_ESI);
            if (iVar6 == iVar3) {
              local_2c = (undefined1 **)&stack0xffffffe4;
              local_30 = (undefined4 *)0x848916;
              FUN_00404da4(unaff_ESI,local_10 + 1,iVar8 - local_10);
            }
            else {
              local_2c = (undefined1 **)&stack0xffffffe4;
              local_30 = (undefined4 *)0x8488fe;
              FUN_00404da4(unaff_ESI,local_10 + 1,(iVar8 - local_10) + -1);
            }
            if (local_8 == 3) {
              local_30 = (undefined4 *)0x848936;
              local_2c = unaff_EDI;
              FUN_0051ca38(*(int *)(param_1 + 0x348),2,
                           *(undefined4 *)(*(int *)(param_1 + 0x348) + 0x22c));
            }
            if (local_8 == 4) {
              local_30 = (undefined4 *)0x848956;
              local_2c = unaff_EDI;
              FUN_0051ca38(*(int *)(param_1 + 0x348),3,
                           *(undefined4 *)(*(int *)(param_1 + 0x348) + 0x22c));
            }
            if (local_8 == 5) {
              puVar4 = (undefined1 *)(*(int *)(*(int *)(param_1 + 0x378) + 0x24c) + -1);
              uVar7 = puVar4 == (undefined1 *)0x0;
              if (0 < (int)puVar4) {
                local_c = 1;
                local_20 = puVar4;
                do {
                  local_2c = (undefined1 **)&local_34;
                  local_30 = (undefined1 **)0x848996;
                  FUN_0051c9b8(*(undefined4 *)(param_1 + 0x378),1,local_c);
                  local_2c = (undefined1 **)0x8489a1;
                  FUN_004095b4(local_34,&local_30);
                  local_2c = (undefined1 **)local_30;
                  local_30 = (undefined4 *)0x8489b0;
                  FUN_004095b4(unaff_EDI,&local_38);
                  ppuVar1 = local_2c;
                  local_2c = (undefined1 **)0x8489b9;
                  FUN_00404c90(ppuVar1,local_38);
                  if ((bool)uVar7) {
                    local_2c = (undefined1 **)&local_40;
                    local_30 = (undefined4 *)0x8489d2;
                    FUN_0051c9b8(*(undefined4 *)(param_1 + 0x378),2,local_c);
                    local_2c = (undefined1 **)0x8489dd;
                    FUN_004095b4(local_40,&local_3c);
                    local_2c = (undefined1 **)local_3c;
                    local_30 = (undefined4 *)0x8489fd;
                    FUN_0051ca38(*(undefined4 *)(param_1 + 0x348),4,
                                 *(undefined4 *)(*(int *)(param_1 + 0x348) + 0x22c));
                    break;
                  }
                  local_c = local_c + 1;
                  local_20 = local_20 + -1;
                  uVar7 = local_20 == (undefined1 *)0x0;
                } while (!(bool)uVar7);
              }
            }
          }
        }
        else {
          local_2c = (undefined1 **)0x8488ac;
          iVar3 = FUN_00404b4c(unaff_ESI);
          if (iVar6 == iVar3) goto LAB_008488b4;
        }
        iVar6 = iVar6 + 1;
        iVar5 = iVar5 + -1;
        uVar7 = iVar5 == 0;
      } while (!(bool)uVar7);
    }
  }
  puVar4 = local_20;
  *in_FS_OFFSET = local_28;
  local_20 = &LAB_00848a42;
  local_24 = (undefined1 *)0x848a2d;
  FUN_004048b8(&local_40,8,puVar4);
  local_24 = (undefined1 *)0x848a3a;
  FUN_004048b8(&stack0xffffffe4,2);
  return;
}

